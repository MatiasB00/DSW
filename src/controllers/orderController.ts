import Boom from '@hapi/boom';
import { Request, ResponseToolkit } from '@hapi/hapi';
import Joi from 'joi';
import { getAuthCredentials } from '../auth/jwtAuth.js';
import { CreateOrderInput, OrderStatus, PrintOrderInput, UploadedPdf } from '../entities/orderEntity.js';
import * as orderService from '../services/orderService.js';
import { PRINTING_SIZES } from '../shared/printingSizes.js';



const printOrderPayloadSchema = Joi.object({
  tamanio: Joi.string().valid(...PRINTING_SIZES).required(),
  tipoColor: Joi.string().valid('blanco y negro', 'color').required(),
  faz: Joi.string().valid('simple', 'doble').required(),
  cantCopias: Joi.number().integer().min(1).max(4294967295).required(),
  observacion: Joi.string().max(2000).allow('').default(''),
  archivo: Joi.any().required(),
}).unknown(false);

export async function findAll(request: Request, h: ResponseToolkit) {
  const credentials = getAuthCredentials(request.auth.credentials);
  return h.response(await orderService.findAll(credentials)).code(200);
}

export async function findOne(request: Request, h: ResponseToolkit) {
  const credentials = getAuthCredentials(request.auth.credentials);
  const order = await orderService.findOne(Number(request.params.id), credentials);
  return h.response(order).code(200);
}

export async function create(request: Request, h: ResponseToolkit) {
  const credentials = getAuthCredentials(request.auth.credentials);
  const payload = request.payload as Omit<CreateOrderInput, 'IDUsuario'>;
  const order = await orderService.create(payload, credentials);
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

  const { archivo: uploadedFile, ...details } = validation.value as PrintOrderInput & {
    archivo: UploadedPdf;
  };
  const order = await orderService.createPrint(details, uploadedFile, credentials);
  return h.response(order).code(201);
}

export async function update(request: Request, h: ResponseToolkit) {
  const { estado: status } = request.payload as { estado: OrderStatus };
  const order = await orderService.update(Number(request.params.id), status);
  return h.response(order).code(200);
}