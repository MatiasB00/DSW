import Boom from '@hapi/boom';
import { CategoryInput } from '../entities/categoryEntity.js';
import * as categoryRepository from '../repositories/categoryRepository.js';

export async function findAll() {
    return categoryRepository.findAll();
}

export async function findOne(id: number) {
    const record = await categoryRepository.findOne(id);
    if (!record) throw Boom.notFound('No se encontró la categoría solicitada.');
    return record;
}

export async function create(input: CategoryInput): Promise<number> {
    return categoryRepository.create(input);
}

export async function update(id: number, input: CategoryInput): Promise<void> {
    const updated = await categoryRepository.update(id, input);
    if (!updated) throw Boom.notFound('No se encontró la categoría solicitada.');
}

export async function remove(id: number): Promise<void> {
    const removed = await categoryRepository.remove(id);
    if (!removed) throw Boom.notFound('No se encontró la categoría solicitada.');
}