import * as priceRepository from '../repositories/priceRepository.js';

export async function findAll(productId: number) {
    return priceRepository.findAll(productId);
}

export async function create(productId: number, value: number): Promise<void> {
    await priceRepository.create(productId, value);
}