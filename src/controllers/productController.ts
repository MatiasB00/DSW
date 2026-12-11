import { Request, ResponseToolkit } from '@hapi/hapi';
import { ProductInput } from '../entities/productEntity.js';
import * as productService from '../services/productService.js';

export async function findAll(_request: Request, h: ResponseToolkit) {
  return h.response(await productService.findAll()).code(200);
}

export async function findOne(request: Request, h: ResponseToolkit) {
  const record = await productService.findOne(Number(request.params.id));
  return h.response(record).code(200);
}

export async function create(request: Request, h: ResponseToolkit) {
  const id = await productService.create(request.payload as ProductInput);
  return h.response({ id }).code(201);
}

export async function update(request: Request, h: ResponseToolkit) {
  await productService.update(
    Number(request.params.id),
    request.payload as ProductInput,
  );
  return h.response({ message: 'Producto actualizado.' }).code(200);
}

export async function remove(request: Request, h: ResponseToolkit) {
  await productService.remove(Number(request.params.id));
  return h.response().code(204);
}