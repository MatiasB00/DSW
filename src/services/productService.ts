import Boom from '@hapi/boom';
import { ProductInput } from '../entities/productEntity.js';
import * as productRepository from '../repositories/productRepository.js';

export async function findAll() {
    return productRepository.findAll();
}

export async function findOne(id: number) {
    const record = await productRepository.findOne(id);
    if (!record) throw Boom.notFound('No se encontró el producto solicitado.');
    return record;
}

export async function create(input: ProductInput): Promise<number> {
    return productRepository.create(input);
}

export async function update(id: number, input: ProductInput): Promise<void> {
    const updated = await productRepository.update(id, input);
    if (!updated) throw Boom.notFound('No se encontró el producto solicitado.');
}

export async function remove(id: number): Promise<void> {
    const removed = await productRepository.remove(id);
    if (!removed) throw Boom.notFound('No se encontró el producto solicitado.');
}