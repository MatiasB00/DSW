import { Request, ResponseToolkit } from '@hapi/hapi';
import { PrintingPriceInput } from '../entities/printingPriceEntity.js';
import * as printingPriceService from '../services/printingPriceService.js';

export async function findAll(_request: Request, h: ResponseToolkit) {
  return h.response(await printingPriceService.findAll()).code(200);
}

export async function create(request: Request, h: ResponseToolkit) {
  await printingPriceService.create(request.payload as PrintingPriceInput);
  return h.response({ message: 'Precio de impresión creado.' }).code(201);
}

export async function update(request: Request, h: ResponseToolkit) {
  const { tamanio: size, fechaDesde: effectiveAt } = request.params as {
    tamanio: string;
    fechaDesde: string;
  };
  await printingPriceService.update(
    size,
    effectiveAt,
    request.payload as PrintingPriceInput,
  );
  return h.response({ message: 'Precio de impresión actualizado.' }).code(200);
}