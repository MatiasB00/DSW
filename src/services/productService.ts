import Boom from '@hapi/boom';
import { ProductInput } from '../entities/productEntity.js';
import * as productRepository from '../repositories/productRepository.js';
import { RepositoryConstraintError } from '../repositories/repositoryErrors.js';

export async function findAll() {
    return productRepository.findAll();
}

export async function findOne(id: number) {
    const record = await productRepository.findOne(id);
    if (!record) throw Boom.notFound('No se encontró el producto solicitado.');
    return record;
}

export async function create(input: ProductInput): Promise<number> {
    if (!await productRepository.referencesExist(input)) {
        throw Boom.conflict('El proveedor o la categoría indicados no existen.');
    }
    try {
        return await productRepository.create(input);
    } catch (error) {
        if (error instanceof RepositoryConstraintError && error.constraint === 'foreign-key') {
            throw Boom.conflict('El proveedor o la categoría indicados no existen.');
        }
        throw error;
    }
}

export async function update(id: number, input: ProductInput): Promise<void> {
    if (!await productRepository.findOne(id)) {
        throw Boom.notFound('No se encontró el producto solicitado.');
    }
    if (!await productRepository.referencesExist(input)) {
        throw Boom.conflict('El proveedor o la categoría indicados no existen.');
    }
    try {
        const updated = await productRepository.update(id, input);
        if (!updated) throw Boom.notFound('No se encontró el producto solicitado.');
    } catch (error) {
        if (error instanceof RepositoryConstraintError && error.constraint === 'foreign-key') {
            throw Boom.conflict('El proveedor o la categoría indicados no existen.');
        }
        throw error;
    }
}

export async function remove(id: number): Promise<void> {
    try {
        const removed = await productRepository.remove(id);
        if (!removed) throw Boom.notFound('No se encontró el producto solicitado.');
    } catch (error) {
        if (error instanceof RepositoryConstraintError && error.constraint === 'foreign-key') {
            throw Boom.conflict('No se puede eliminar el producto porque está asociado a un pedido.');
        }
        throw error;
    }
}