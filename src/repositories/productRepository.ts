import { prisma } from '../../lib/prisma.js';
import { Prisma } from '../../generated/prisma/client.js';
import { ProductInput } from '../entities/productEntity.js';
import { toRepositoryError } from './repositoryErrors.js';

export async function findAll() {
    const products = await prisma.producto.findMany({
        select: {
            IDProducto: true,
            nombre: true,
            descripcion: true,
            stock: true,
            IDProveedor: true,
            IDCategoria: true,
            categoria: { select: { nombre: true } },
            proveedor: { select: { razonSocial: true } },
            precio: {
                select: { valor: true },
                orderBy: { fechaDesde: 'desc' },
                take: 1,
            },
        },
        orderBy: { IDProducto: 'asc' },
    });

    return products.map((product) => ({
        IDProducto: product.IDProducto,
        nombre: product.nombre,
        descripcion: product.descripcion,
        stock: product.stock,
        IDProveedor: product.IDProveedor,
        IDCategoria: product.IDCategoria,
        categoria: product.categoria?.nombre ?? null,
        proveedorNombre: product.proveedor?.razonSocial ?? null,
        precio: product.precio[0]?.valor ?? 0,
    }));
}

export async function findOne(id: number) {
    const product = await prisma.producto.findUnique({
        where: { IDProducto: id },
        select: {
            IDProducto: true,
            nombre: true,
            descripcion: true,
            stock: true,
            IDProveedor: true,
            IDCategoria: true,
            categoria: { select: { nombre: true } },
            proveedor: { select: { razonSocial: true } },
            precio: {
                select: { valor: true },
                orderBy: { fechaDesde: 'desc' },
                take: 1,
            },
        },
    });
    if (!product) return undefined;

    return {
        IDProducto: product.IDProducto,
        nombre: product.nombre,
        descripcion: product.descripcion,
        stock: product.stock,
        IDProveedor: product.IDProveedor,
        IDCategoria: product.IDCategoria,
        categoria: product.categoria?.nombre ?? null,
        proveedorNombre: product.proveedor?.razonSocial ?? null,
        precio: product.precio[0]?.valor ?? 0,
    };
}

export async function referencesExist(input: ProductInput): Promise<boolean> {
    const [provider, category] = await Promise.all([
        input.IDProveedor == null
            ? Promise.resolve(true)
            : prisma.proveedor.findUnique({
                where: { IDProveedor: input.IDProveedor },
                select: { IDProveedor: true },
            }).then(Boolean),
        input.IDCategoria == null
            ? Promise.resolve(true)
            : prisma.categoria.findUnique({
                where: { IDCategoria: input.IDCategoria },
                select: { IDCategoria: true },
            }).then(Boolean),
    ]);
    return provider && category;
}

export async function create(product: ProductInput): Promise<number> {
    try {
        const created = await prisma.producto.create({
            data: {
                nombre: product.nombre,
                descripcion: product.descripcion,
                stock: product.stock ?? 0,
                IDProveedor: product.IDProveedor === undefined ? null : product.IDProveedor,
                IDCategoria: product.IDCategoria === undefined ? null : product.IDCategoria
            }
        });
        return created.IDProducto;
    } catch (error) {
        throw toRepositoryError(error);
    }
}


export async function update(id: number, product: ProductInput): Promise<boolean> {
    const data: Prisma.productoUncheckedUpdateInput = {};

    if (product.nombre !== undefined) {
        data.nombre = product.nombre;
    }
    if (product.descripcion !== undefined) {
        data.descripcion = product.descripcion;
    }
    if (product.IDProveedor !== undefined) {
        data.IDProveedor = product.IDProveedor;
    }
    if (product.stock !== undefined) {
        data.stock = product.stock;
    }
    if (product.IDCategoria !== undefined) {
        data.IDCategoria = product.IDCategoria;
    }
    try {
        await prisma.producto.update({
            where: { IDProducto: id },
            data,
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
        await prisma.producto.delete({
            where: {
                IDProducto: id
            }
        });
        return true;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') return false;
        }
        throw toRepositoryError(error);
    }
}
