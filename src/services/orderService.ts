import Boom from '@hapi/boom';
import { AuthCredentials } from '../auth/jwtAuth.js';
import {
    CreateOrderInput,
    OrderStatus,
    PrintOrderInput,
    UploadedPdf,
} from '../entities/orderEntity.js';
import * as orderRepository from '../repositories/orderRepository.js';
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
    const orderId = await orderRepository.create({
        ...payload,
        IDUsuario: credentials.userId,
    });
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
    const orderId = await orderRepository.create({
        IDUsuario: credentials.userId,
        tipo: 'impresion',
        impresion: details,
    });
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
    const updated = await orderRepository.update(id, status);
    if (!updated) throw Boom.notFound('No se encontró el pedido solicitado.');
    return orderRepository.findOne(id);
}