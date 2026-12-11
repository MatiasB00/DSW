import { Request, ResponseToolkit } from '@hapi/hapi';
import { ProviderInput } from '../entities/providerEntity.js';
import * as providerService from '../services/providerService.js';

export async function findAll(_request: Request, h: ResponseToolkit) {
  return h.response(await providerService.findAll()).code(200);
}

export async function findOne(request: Request, h: ResponseToolkit) {
  const record = await providerService.findOne(Number(request.params.id));
  return h.response(record).code(200);
}

export async function create(request: Request, h: ResponseToolkit) {
  const id = await providerService.create(request.payload as ProviderInput);
  return h.response({ id }).code(201);
}

export async function update(request: Request, h: ResponseToolkit) {
  await providerService.update(
    Number(request.params.id),
    request.payload as ProviderInput,
  );
  return h.response({ message: 'Proveedor actualizado.' }).code(200);
}

export async function remove(request: Request, h: ResponseToolkit) {
  await providerService.remove(Number(request.params.id));
  return h.response().code(204);
}