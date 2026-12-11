import { Request, ResponseToolkit } from '@hapi/hapi';
import { CategoryInput } from '../entities/categoryEntity.js';
import * as categoryService from '../services/categoryService.js';

export async function findAll(_request: Request, h: ResponseToolkit) {
    return h.response(await categoryService.findAll()).code(200);
}

export async function findOne(request: Request, h: ResponseToolkit) {
    const record = await categoryService.findOne(Number(request.params.id));
    return h.response(record).code(200);
}

export async function create(request: Request, h: ResponseToolkit) {
    const id = await categoryService.create(request.payload as CategoryInput);
    return h.response({ id }).code(201);
}

export async function update(request: Request, h: ResponseToolkit) {
    await categoryService.update(
        Number(request.params.id),
        request.payload as CategoryInput,
    );
    return h.response({ message: 'Categoría actualizada con éxito.' }).code(200);
}

export async function remove(request: Request, h: ResponseToolkit) {
    await categoryService.remove(Number(request.params.id));
    return h.response().code(204);
}