import Boom from '@hapi/boom';
import { UserInput } from '../entities/userEntity.js';
import * as userRepository from '../repositories/userRepository.js';

export async function findAll() {
  return userRepository.findAll();
}

export async function findOne(id: number) {
  const record = await userRepository.findOne(id);
  if (!record) throw Boom.notFound('No se encontró el usuario solicitado.');
  return record;
}

export async function create(input: UserInput): Promise<number> {
  return userRepository.create(input);
}

export async function update(id: number, input: UserInput): Promise<void> {
  const updated = await userRepository.update(id, input);
  if (!updated) throw Boom.notFound('No se encontró el usuario solicitado.');
}

export async function remove(id: number): Promise<void> {
  const removed = await userRepository.remove(id);
  if (!removed) throw Boom.notFound('No se encontró el usuario solicitado.');
}
