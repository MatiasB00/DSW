import { Request, ResponseToolkit } from '@hapi/hapi';
import { UserInput } from '../entities/userEntity.js';
import * as userService from '../services/userService.js';

export async function findAll(_request: Request, h: ResponseToolkit) {
  return h.response(await userService.findAll()).code(200);
}

export async function findOne(request: Request, h: ResponseToolkit) {
  const record = await userService.findOne(Number(request.params.id));
  return h.response(record).code(200);
}

export async function create(request: Request, h: ResponseToolkit) {
  const id = await userService.create(request.payload as UserInput);
  return h.response({ id }).code(201);
}

export async function update(request: Request, h: ResponseToolkit) {
  await userService.update(
    Number(request.params.id),
    request.payload as UserInput,
  );
  return h.response({ message: 'Usuario actualizado.' }).code(200);
}

export async function remove(request: Request, h: ResponseToolkit) {
  await userService.remove(Number(request.params.id));
  return h.response().code(204);
}
