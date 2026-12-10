import { Request, ResponseToolkit } from '@hapi/hapi';
import * as priceModel from '../models/priceModel.js';

export async function findAll(request: Request, h: ResponseToolkit) {
    const productId = Number(request.params.id);
    const priceHistory = await priceModel.findAll(productId);
    return h.response(priceHistory).code(200);
}

export async function create(request: Request, h: ResponseToolkit) {
    const productId = Number(request.params.id);
    const payload = request.payload as { valor: number };

    await priceModel.create(productId, payload.valor);
    return h.response({ message: 'Precio registrado con éxito.' }).code(201);
}
