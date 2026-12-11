import { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { toRepositoryError } from './repositoryErrors.js';

export async function findAll(id: number) {
    return prisma.precio.findMany({
        select: {
            IDProducto: true,
            fechaDesde: true,
            valor: true
        },
        where: {
            IDProducto: id
        },
        orderBy: {
            fechaDesde: 'desc'
        }
    });
}

export async function create(id: number, value: number): Promise<void> {
    try {
        await prisma.precio.create({
            data: {
                IDProducto: id,
                valor: value
            },
            select: {
                IDProducto: true
            }
        });
    } catch (error) {
        throw toRepositoryError(error);
    }
}