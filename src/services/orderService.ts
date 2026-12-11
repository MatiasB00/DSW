import Boom from '@hapi/boom';
import { AuthCredentials } from '../auth/jwtAuth.js';
import {
    CreateOrderInput,
    ORDER_STATUSES,
    OrderStatus,
    PrintOrderInput,
    UploadedPdf,
} from '../entities/orderEntity.js';
import * as orderRepository from '../repositories/orderRepository.js';
import {
    OrderRepositoryError,
    RepositoryConstraintError,
} from '../repositories/repositoryErrors.js';
import { MoneyError } from '../shared/money.js';
import { sendOrderConfirmationEmail } from './emailService.js';

const MAX_PRINT_FILE_BYTES = 20 * 1024 * 1024;

async function validatePdf(upload: UploadedPdf): Promise<string> {
    if (!upload.hapi?.filename || !/\.pdf$/i.test(upload.hapi.filename)) {
        throw Boom.badRequest('El archivo adjunto debe tener extensión .pdf.');
    }
    const fileName = upload.hapi.filename;

    let totalBytes = 0;
    let header = Buffer.alloc(0);
    for await (const chunk of upload) {
        const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        totalBytes += bytes.length;
        if (totalBytes > MAX_PRINT_FILE_BYTES) {
            throw Boom.entityTooLarge('El archivo PDF no puede superar los 20 MB.');
        }
        if (header.length < 1024) {
            header = Buffer.concat([header, bytes.subarray(0, 1024 - header.length)]);
        }
    }

    if (totalBytes < 5 || header.indexOf(Buffer.from('%PDF-')) === -1) {
        throw Boom.badRequest('El archivo enviado no parece ser un documento PDF válido.');
    }

    return fileName;
}

export async function findAll(credentials: AuthCredentials) {
    const userId = credentials.role === 'admin' ? undefined : credentials.userId;
    return orderRepository.findAll(userId);
}

export async function findOne(id: number, credentials: AuthCredentials) {
    const order = await orderRepository.findOne(id);
    if (!order) throw Boom.notFound('No se encontró el pedido solicitado.');
    if (credentials.role !== 'admin' && order.IDUsuario !== credentials.userId) {
        throw Boom.notFound('No se encontró el pedido solicitado.');
    }
    return order;
}

export async function create(
    payload: Omit<CreateOrderInput, 'IDUsuario'>,
    credentials: AuthCredentials,
) {
    if (payload.tipo === 'insumo') {
        const productIds = (payload.items ?? []).map((item) => item.IDProducto);
        if (new Set(productIds).size !== productIds.length) {
            throw Boom.conflict('El pedido contiene productos repetidos.');
        }
    }

    let orderId: number;
    try {
        orderId = await orderRepository.create({
            ...payload,
            IDUsuario: credentials.userId,
        });
    } catch (error) {
        throwOrderError(error);
    }
    const order = await orderRepository.findOne(orderId);
    if (order) {
        await sendOrderConfirmationEmail(order, {
            email: credentials.email,
            firstName: credentials.firstName,
            lastName: credentials.lastName,
        });
    }
    return order;
}

export async function createPrint(
    details: PrintOrderInput,
    uploadedFile: UploadedPdf,
    credentials: AuthCredentials,
) {
    const fileName = await validatePdf(uploadedFile);
    let orderId: number;
    try {
        orderId = await orderRepository.create({
            IDUsuario: credentials.userId,
            tipo: 'impresion',
            impresion: details,
        });
    } catch (error) {
        throwOrderError(error);
    }
    const order = await orderRepository.findOne(orderId);
    if (order) {
        await sendOrderConfirmationEmail(
            order,
            {
                email: credentials.email,
                firstName: credentials.firstName,
                lastName: credentials.lastName,
            },
            { fileName },
        );
    }
    return order;
}

export async function update(id: number, status: OrderStatus) {
    if (!ORDER_STATUSES.includes(status)) {
        throw Boom.badRequest('El estado del pedido no es válido.');
    }
    const updated = await orderRepository.update(id, status);
    if (!updated) throw Boom.notFound('No se encontró el pedido solicitado.');
    return orderRepository.findOne(id);
}

function throwOrderError(error: unknown): never {
    if (error instanceof RepositoryConstraintError) {
        if (error.constraint === 'unique') {
            throw Boom.conflict('El pedido contiene productos repetidos.');
        }
        throw Boom.conflict('No se puede completar el pedido por una relación inválida.');
    }
    if (error instanceof OrderRepositoryError) {
        switch (error.code) {
            case 'user-not-found':
            case 'product-not-found':
            case 'product-price-not-found':
                throw Boom.notFound(error.message);
            case 'items-required':
                throw Boom.badRequest('El pedido de insumos debe incluir al menos un producto.');
            case 'insufficient-stock':
            case 'printing-price-not-found':
                throw Boom.badRequest(error.message);
            case 'print-details-required':
                throw Boom.badRequest('Faltan los datos del pedido de impresión.');
        }
    }
    if (error instanceof MoneyError) {
        if (error.reason === 'out-of-range') {
            throw Boom.badRequest('El subtotal del pedido supera el máximo permitido.');
        }
        throw Boom.badRequest('El importe debe tener hasta dos decimales.');
    }
    throw error;
}