import { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { ProviderInput } from '../entities/providerEntity.js';
import { toRepositoryError } from './repositoryErrors.js';

function isPrismaError(
    error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
    return error instanceof Prisma.PrismaClientKnownRequestError;
}

export async function findAll() {
    return prisma.proveedor.findMany({
        select: {
            IDProveedor: true,
            cuit: true,
            razonSocial: true,
            email: true,
            telefono: true,
            direccion: true,
        },
        orderBy: { IDProveedor: 'asc' },
    });
}

export async function findOne(id: number) {
    return prisma.proveedor.findUnique({
        select: {
            IDProveedor: true,
            cuit: true,
            razonSocial: true,
            email: true,
            telefono: true,
            direccion: true,
        },
        where: { IDProveedor: id },
    });
}

export async function hasUniqueFieldConflict(
    provider: ProviderInput,
    exceptId?: number,
): Promise<boolean> {
    return (await prisma.proveedor.count({
        where: {
            OR: [{ cuit: provider.cuit }, { email: provider.email }],
            ...(exceptId === undefined ? {} : { IDProveedor: { not: exceptId } }),
        },
    })) > 0;
}

export async function create(provider: ProviderInput): Promise<number> {
    try {
        const created = await prisma.proveedor.create({
            data: {
                cuit: provider.cuit,
                razonSocial: provider.razonSocial,
                email: provider.email,
                telefono: provider.telefono ?? null,
                direccion: provider.direccion ?? null,
            },
            select: { IDProveedor: true },
        });
        return created.IDProveedor;
    } catch (error) {
        throw toRepositoryError(error);
    }
}

export async function update(id: number, provider: ProviderInput): Promise<boolean> {
    const data: Prisma.proveedorUncheckedUpdateInput = {
        cuit: provider.cuit,
        razonSocial: provider.razonSocial,
        email: provider.email,
        telefono: provider.telefono ?? null,
        direccion: provider.direccion ?? null,
    };

    try {
        await prisma.proveedor.update({
            where: { IDProveedor: id },
            data,
        });
        return true;
    } catch (error) {
        if (isPrismaError(error)) {
            if (error.code === 'P2025') return false;
        }
        throw toRepositoryError(error);
    }
}

export async function remove(id: number): Promise<boolean> {
    try {
        await prisma.proveedor.delete({ where: { IDProveedor: id } });
        return true;
    } catch (error) {
        if (isPrismaError(error)) {
            if (error.code === 'P2025') return false;
        }
        throw toRepositoryError(error);
    }
}
