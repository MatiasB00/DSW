import Boom from '@hapi/boom';
import { CategoryInput } from '../entities/categoryEntity.js';
import * as categoryRepository from '../repositories/categoryRepository.js';
import { RepositoryConstraintError } from '../repositories/repositoryErrors.js';

export async function findAll() {
    return categoryRepository.findAll();
}

export async function findOne(id: number) {
    const record = await categoryRepository.findOne(id);
    if (!record) throw Boom.notFound('No se encontró la categoría solicitada.');
    return record;
}

export async function create(input: CategoryInput): Promise<number> {
    if (await categoryRepository.existsByName(input.nombre)) {
        throw Boom.conflict('Ya existe una categoría con ese nombre.');
    }

    try {
        return await categoryRepository.create(input);
    } catch (error) {
        if (error instanceof RepositoryConstraintError && error.constraint === 'unique') {
            throw Boom.conflict('Ya existe una categoría con ese nombre.');
        }
        throw error;
    }
}

export async function update(id: number, input: CategoryInput): Promise<void> {
    if (!await categoryRepository.findOne(id)) {
        throw Boom.notFound('No se encontró la categoría solicitada.');
    }
    if (await categoryRepository.existsByName(input.nombre, id)) {
        throw Boom.conflict('Ya existe una categoría con ese nombre.');
    }

    try {
        const updated = await categoryRepository.update(id, input);
        if (!updated) throw Boom.notFound('No se encontró la categoría solicitada.');
    } catch (error) {
        if (error instanceof RepositoryConstraintError && error.constraint === 'unique') {
            throw Boom.conflict('Ya existe una categoría con ese nombre.');
        }
        throw error;
    }
}

export async function remove(id: number): Promise<void> {
    try {
        const removed = await categoryRepository.remove(id);
        if (!removed) throw Boom.notFound('No se encontró la categoría solicitada.');
    } catch (error) {
        if (error instanceof RepositoryConstraintError && error.constraint === 'foreign-key') {
            throw Boom.conflict('No se puede eliminar una categoría asociada a productos.');
        }
        throw error;
    }
}