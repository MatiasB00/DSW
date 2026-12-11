import Boom from '@hapi/boom';
import { ProviderInput } from '../entities/providerEntity.js';
import * as providerRepository from '../repositories/providerRepository.js';
import { RepositoryConstraintError } from '../repositories/repositoryErrors.js';

function throwIfUniqueConflict(error: unknown): void {
    if (error instanceof RepositoryConstraintError && error.constraint === 'unique') {
        throw Boom.conflict('Ya existe un proveedor con ese CUIT o email.');
    }
}

export async function findAll() {
    return providerRepository.findAll();
}

export async function findOne(id: number) {
    const record = await providerRepository.findOne(id);
    if (!record) throw Boom.notFound('No se encontró el proveedor solicitado.');
    return record;
}

export async function create(input: ProviderInput): Promise<number> {
    if (await providerRepository.hasUniqueFieldConflict(input)) {
        throw Boom.conflict('Ya existe un proveedor con ese CUIT o email.');
    }
    try {
        return await providerRepository.create(input);
    } catch (error) {
        throwIfUniqueConflict(error);
        throw error;
    }
}

export async function update(id: number, input: ProviderInput): Promise<void> {
    if (!await providerRepository.findOne(id)) {
        throw Boom.notFound('No se encontró el proveedor solicitado.');
    }
    if (await providerRepository.hasUniqueFieldConflict(input, id)) {
        throw Boom.conflict('Ya existe un proveedor con ese CUIT o email.');
    }
    try {
        const updated = await providerRepository.update(id, input);
        if (!updated) throw Boom.notFound('No se encontró el proveedor solicitado.');
    } catch (error) {
        throwIfUniqueConflict(error);
        throw error;
    }
}

export async function remove(id: number): Promise<void> {
    try {
        const removed = await providerRepository.remove(id);
        if (!removed) throw Boom.notFound('No se encontró el proveedor solicitado.');
    } catch (error) {
        if (error instanceof RepositoryConstraintError && error.constraint === 'foreign-key') {
            throw Boom.conflict('No se puede eliminar un proveedor asociado a productos.');
        }
        throw error;
    }
}