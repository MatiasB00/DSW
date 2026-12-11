import Boom from '@hapi/boom';
import * as priceRepository from '../repositories/priceRepository.js';
import * as productRepository from '../repositories/productRepository.js';
import { RepositoryConstraintError } from '../repositories/repositoryErrors.js';

export async function findAll(productId: number) {
    return priceRepository.findAll(productId);
}

export async function create(productId: number, value: number): Promise<void> {
    if (!await productRepository.findOne(productId)) {
        throw Boom.notFound('No se encontró el producto solicitado.');
    }

    try {
        await priceRepository.create(productId, value);
    } catch (error) {
        if (error instanceof RepositoryConstraintError) {
            if (error.constraint === 'foreign-key') {
                throw Boom.notFound('No se encontró el producto solicitado.');
            }
            throw Boom.conflict('El precio ya existe.');
        }
        throw error;
    }
}