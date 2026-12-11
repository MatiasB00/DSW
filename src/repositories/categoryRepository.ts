import { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { CategoryInput } from '../entities/categoryEntity.js';
import { toRepositoryError } from './repositoryErrors.js';

export async function findAll() {
    return prisma.categoria.findMany({
        select: {
            IDCategoria: true,
            nombre: true,
        },
        orderBy: {
            nombre: 'asc',
        },
    });
}

export async function findOne(id: number) {
    return prisma.categoria.findUnique({
        select: {
            IDCategoria: true,
            nombre: true,
        },
        where: {
            IDCategoria: id,
        },
    });
}

export async function existsByName(name: string, exceptId?: number): Promise<boolean> {
    return (await prisma.categoria.count({
        where: {
            nombre: name,
            ...(exceptId === undefined ? {} : { IDCategoria: { not: exceptId } }),
        },
    })) > 0;
}

export async function create(category: CategoryInput): Promise<number> {
    try {
        const created = await prisma.categoria.create({
            data: {
                nombre: category.nombre,
            },
            select: {
                IDCategoria: true,
            },
        });
        return created.IDCategoria;
    } catch (error) {
        throw toRepositoryError(error);
    }
}

export async function update(id: number, category: CategoryInput): Promise<boolean> {
    try {
        await prisma.categoria.update({
            data: {
                nombre: category.nombre,
            },
            where: {
                IDCategoria: id,
            },
        });
        return true;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') return false;
        }
        throw toRepositoryError(error);
    }
}

export async function remove(id: number): Promise<boolean> {
    try {
        await prisma.categoria.delete({
            where: {
                IDCategoria: id,
            },
        });
        return true;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') return false;
        }
        throw toRepositoryError(error);
    }
}