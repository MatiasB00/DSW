import Boom from '@hapi/boom';
import { UserInput } from '../entities/userEntity.js';
import * as userRepository from '../repositories/userRepository.js';
import { RepositoryConstraintError } from '../repositories/repositoryErrors.js';

export async function findAll() {
  return userRepository.findAll();
}

export async function findOne(id: number) {
  const record = await userRepository.findOne(id);
  if (!record) throw Boom.notFound('No se encontró el usuario solicitado.');
  return record;
}

export async function create(input: UserInput): Promise<number> {
  if (await userRepository.emailExists(input.email)) {
    throw Boom.conflict('Ya existe un usuario con ese email.');
  }
  try {
    return await userRepository.create(input);
  } catch (error) {
    if (error instanceof RepositoryConstraintError && error.constraint === 'unique') {
      throw Boom.conflict('Ya existe un usuario con ese email.');
    }
    throw error;
  }
}

export async function update(id: number, input: UserInput): Promise<void> {
  if (!await userRepository.findOne(id)) {
    throw Boom.notFound('No se encontró el usuario solicitado.');
  }
  if (await userRepository.emailExists(input.email, id)) {
    throw Boom.conflict('Ya existe un usuario con ese email.');
  }
  try {
    const updated = await userRepository.update(id, input);
    if (!updated) throw Boom.notFound('No se encontró el usuario solicitado.');
  } catch (error) {
    if (error instanceof RepositoryConstraintError && error.constraint === 'unique') {
      throw Boom.conflict('Ya existe un usuario con ese email.');
    }
    throw error;
  }
}

export async function remove(id: number): Promise<void> {
  try {
    const removed = await userRepository.remove(id);
    if (!removed) throw Boom.notFound('No se encontró el usuario solicitado.');
  } catch (error) {
    if (error instanceof RepositoryConstraintError && error.constraint === 'foreign-key') {
      throw Boom.conflict('No se puede eliminar un usuario que tiene pedidos.');
    }
    throw error;
  }
}
