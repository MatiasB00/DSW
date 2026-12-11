import Boom from '@hapi/boom';
import { ProviderInput } from '../entities/providerEntity.js';
import * as providerRepository from '../repositories/providerRepository.js';

export async function findAll() {
    return providerRepository.findAll();
}

export async function findOne(id: number) {
    const record = await providerRepository.findOne(id);
    if (!record) throw Boom.notFound('No se encontró el proveedor solicitado.');
    return record;
}

export async function create(input: ProviderInput): Promise<number> {
    return providerRepository.create(input);
}

export async function update(id: number, input: ProviderInput): Promise<void> {
    const updated = await providerRepository.update(id, input);
    if (!updated) throw Boom.notFound('No se encontró el proveedor solicitado.');
}

export async function remove(id: number): Promise<void> {
    const removed = await providerRepository.remove(id);
    if (!removed) throw Boom.notFound('No se encontró el proveedor solicitado.');
}