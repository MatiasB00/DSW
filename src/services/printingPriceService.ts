import Boom from '@hapi/boom';
import { PrintingPriceInput } from '../entities/printingPriceEntity.js';
import * as printingPriceRepository from '../repositories/printingPriceRepository.js';
import { RepositoryConstraintError } from '../repositories/repositoryErrors.js';

export async function findAll() {
    return printingPriceRepository.findAll();
}

export async function create(input: PrintingPriceInput): Promise<void> {
    try {
        await printingPriceRepository.create(input);
    } catch (error) {
        if (error instanceof RepositoryConstraintError && error.constraint === 'unique') {
            throw Boom.conflict('Ya existe un precio para ese tamaño y fecha.');
        }
        throw error;
    }
}

export async function update(
    originalSize: string,
    effectiveAt: string,
    input: PrintingPriceInput,
): Promise<void> {
    try {
        const updated = await printingPriceRepository.update(
            originalSize,
            effectiveAt,
            input,
        );
        if (!updated) throw Boom.notFound('No se encontró el precio de impresión solicitado.');
    } catch (error) {
        if (error instanceof RepositoryConstraintError) {
            if (error.constraint === 'unique') {
                throw Boom.conflict('Ya existe un precio para ese tamaño y fecha.');
            }
            throw Boom.conflict('No se puede cambiar el tamaño: hay pedidos que usan este precio.');
        }
        throw error;
    }
}