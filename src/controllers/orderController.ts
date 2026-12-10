import Boom from '@hapi/boom';
import { Request, ResponseToolkit } from '@hapi/hapi';
import Joi from 'joi';
import { Readable } from 'node:stream';
import * as orders from '../models/orderModel.js';
import { getAuthCredentials } from '../auth/jwtAuth.js';
import { PRINTING_SIZES } from '../shared/printingSizes.js';
import { sendOrderConfirmationEmail } from '../services/emailService.js';


const MAX_PRINT_FILE_BYTES = 20 * 1024 * 1024;
const printOrderPayloadSchema = Joi.object({
  tamanio: Joi.string().valid(...PRINTING_SIZES).required(),
  tipoColor: Joi.string().valid('blanco y negro', 'color').required(),
  faz: Joi.string().valid('simple', 'doble').required(),
  cantCopias: Joi.number().integer().min(1).max(4294967295).required(),
  observacion: Joi.string().max(2000).allow('').default(''),
  archivo: Joi.any().required(),
}).unknown(false);

interface UploadedPdf extends Readable {
  hapi?: {
    filename?: string;
  };
}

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

export async function findAll(request: Request, h: ResponseToolkit) {
  const credentials = getAuthCredentials(request.auth.credentials);
  const userId = credentials.role === 'admin' ? undefined : credentials.userId;
  return h.response(await orders.findAll(userId)).code(200);
}

export async function findOne(request: Request, h: ResponseToolkit) {
  const credentials = getAuthCredentials(request.auth.credentials);
  const order = await orders.findOne(Number(request.params.id));
  if (!order) throw Boom.notFound('No se encontró el pedido solicitado.');
  if (credentials.role !== 'admin' && order.IDUsuario !== credentials.userId) {
    throw Boom.notFound('No se encontró el pedido solicitado.');
  }
  return h.response(order).code(200);
}

export async function create(request: Request, h: ResponseToolkit) {
  const credentials = getAuthCredentials(request.auth.credentials);
  const payload = request.payload as Omit<orders.CreateOrderInput, 'IDUsuario'>;
  const orderId = await orders.create({ ...payload, IDUsuario: credentials.userId });
  const order = await orders.findOne(orderId);
  if (order) {
    await sendOrderConfirmationEmail(order, {
      email: credentials.email,
      firstName: credentials.firstName,
      lastName: credentials.lastName,
    });
  }
  return h.response(order).code(201);
}

export async function createPrint(request: Request, h: ResponseToolkit) {
  const credentials = getAuthCredentials(request.auth.credentials);
  const validation = printOrderPayloadSchema.validate(request.payload, {
    abortEarly: false,
    convert: true,
  });
  if (validation.error) {
    throw Boom.badRequest(validation.error.message);
  }

  const { archivo: uploadedFile, ...details } = validation.value as {
    archivo: UploadedPdf;
    tamanio: string;
    tipoColor: 'blanco y negro' | 'color';
    faz: 'simple' | 'doble';
    cantCopias: number;
    observacion: string;
  };
  const fileName = await validatePdf(uploadedFile);
  const orderId = await orders.create({
    IDUsuario: credentials.userId,
    tipo: 'impresion',
    impresion: details,
  });
  const order = await orders.findOne(orderId);
  if (order) {
    await sendOrderConfirmationEmail(order, {
      email: credentials.email,
      firstName: credentials.firstName,
      lastName: credentials.lastName,
    }, { fileName });
  }
  return h.response(order).code(201);
}

export async function update(request: Request, h: ResponseToolkit) {
  const { estado: status } = request.payload as { estado: orders.OrderStatus };
  const updated = await orders.update(
    Number(request.params.id),
    status,
  );
  if (!updated) throw Boom.notFound('No se encontró el pedido solicitado.');
  return h.response(await orders.findOne(Number(request.params.id))).code(200);
}
