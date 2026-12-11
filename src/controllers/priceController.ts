import { Request, ResponseToolkit } from '@hapi/hapi';
import { PriceInput } from '../entities/priceEntity.js';
import * as priceService from '../services/priceService.js';

export async function findAll(request: Request, h: ResponseToolkit) {
  const productId = Number(request.params.id);
  const priceHistory = await priceService.findAll(productId);
  return h.response(priceHistory).code(200);
}

export async function create(request: Request, h: ResponseToolkit) {
  const productId = Number(request.params.id);
  const payload = request.payload as PriceInput;

  await priceService.create(productId, payload.valor);
  return h.response({ message: 'Precio registrado con éxito.' }).code(201);
}
