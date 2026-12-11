import Boom from '@hapi/boom';
import { PrintingPriceInput } from '../entities/printingPriceEntity.js';
import * as printingPriceRepository from '../repositories/printingPriceRepository.js';

export async function findAll() {
    return printingPriceRepository.findAll();
}

export async function create(input: PrintingPriceInput): Promise<void> {
    await printingPriceRepository.create(input);
}

export async function update(
    originalSize: string,
    effectiveAt: string,
    input: PrintingPriceInput,
): Promise<void> {
    const updated = await printingPriceRepository.update(
        originalSize,
        effectiveAt,
        input,
    );
    if (!updated) throw Boom.notFound('No se encontró el precio de impresión solicitado.');
}