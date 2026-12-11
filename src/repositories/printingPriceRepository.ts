import { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { PrintingPriceInput } from '../entities/printingPriceEntity.js';
import { toRepositoryError } from './repositoryErrors.js';

function isPrismaError(
    error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
    return error instanceof Prisma.PrismaClientKnownRequestError;
}

export async function findAll() {
    return prisma.preciosimpresiones.findMany({
        select: {
            fechaDesde: true,
            tamanio: true,
            precioTamanio: true,
            precioByN: true,
            precioColor: true,
            factorGanancia: true,
        },
        orderBy: [{ tamanio: 'asc' }, { fechaDesde: 'desc' }],
    });
}

export async function create(input: PrintingPriceInput): Promise<void> {
    const now = new Date();
    now.setMilliseconds(0);

    try {
        await prisma.$transaction(async (tx) => {
            const latest = await tx.preciosimpresiones.findFirst({ //encontrame el ultimo precio para este tamaño
                where: { tamanio: input.tamanio },
                orderBy: { fechaDesde: 'desc' },
                select: { fechaDesde: true },
            });

            const nextAfterLatest = latest // verifica si hubo un precio antes para ese tamaño o no. si existio, pone fecha de ese + 1 seg
                ? new Date(latest.fechaDesde.getTime() + 1000) //si nunca hubo, le pone la fecha y hora de ahora
                : now;
            const effectiveDate = nextAfterLatest > now ? nextAfterLatest : now;

            await tx.preciosimpresiones.create({
                data: {
                    fechaDesde: effectiveDate,
                    tamanio: input.tamanio,
                    precioTamanio: input.precioTamanio,
                    precioByN: input.precioByN,
                    precioColor: input.precioColor,
                    factorGanancia: input.factorGanancia ?? 1,
                },
                select: { tamanio: true },
            });
        }, { maxWait: 10000, timeout: 25000 });
    } catch (error) {
        throw toRepositoryError(error);
    }
}

export async function update(
    originalSize: string,
    effectiveAt: string,
    input: PrintingPriceInput,
): Promise<boolean> {
    const effectiveDate = new Date(effectiveAt);

    try {
        return await prisma.$transaction(async (tx) => {

            const current = await tx.preciosimpresiones.findUnique({ //checkea que existe para updatear
                where: {
                    tamanio_fechaDesde: {
                        tamanio: originalSize,
                        fechaDesde: effectiveDate
                    }
                },
                select: { tamanio: true },
            });
            if (!current) return false;

            await tx.preciosimpresiones.update({ //hace el update 
                where: {
                    tamanio_fechaDesde: {
                        tamanio: originalSize,
                        fechaDesde: effectiveDate
                    }
                },
                data: {
                    tamanio: input.tamanio,
                    precioTamanio: input.precioTamanio,
                    precioByN: input.precioByN,
                    precioColor: input.precioColor,
                    factorGanancia: input.factorGanancia ?? 1,
                },
                select: { tamanio: true },
            });
            return true;
        }, { maxWait: 10000, timeout: 25000 });
    } catch (error) {
        if (isPrismaError(error)) {
            if (error.code === 'P2025') return false;
        }
        throw toRepositoryError(error);
    }
}
