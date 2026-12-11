import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../lib/prisma.js';
import * as orderRepository from '../../src/repositories/orderRepository.js';

describe('orderModel.create (integration)', () => {
  let userId = 0;
  let productId = 0;

  beforeAll(async () => {
    const user = await prisma.usuario.create({
      data: {
        nombre: 'Test',
        apellido: 'Integración',
        email: `test-${randomUUID()}@example.test`,
        contrasenia: 'hash-de-prueba',
      },
      select: { IDUsuario: true },
    });
    userId = user.IDUsuario;

    const product = await prisma.producto.create({
      data: {
        nombre: `Producto test ${randomUUID()}`,
        descripcion: 'Fixture de integración',
        stock: 5,
      },
      select: { IDProducto: true },
    });
    productId = product.IDProducto;

    await prisma.precio.create({
      data: {
        IDProducto: productId,
        valor: '10.00',
      },
    });
  });

  afterAll(async () => {
    try {
      if (userId) {
        await prisma.pedido.deleteMany({ where: { IDUsuario: userId } });
      }
      if (productId) {
        await prisma.producto.delete({ where: { IDProducto: productId } });
      }
      if (userId) {
        await prisma.usuario.delete({ where: { IDUsuario: userId } });
      }
    } finally {
      await prisma.$disconnect();
    }
  });

  it('saves the order total and decrements stock in a transaction', async () => {
    const orderId = await orderRepository.create({
      IDUsuario: userId,
      tipo: 'insumo',
      items: [{ IDProducto: productId, cantidad: 2 }],
    });

    const [order, product] = await Promise.all([
      prisma.pedido.findUnique({
        where: { IDPedido: orderId },
        include: { pedidoinsumo: { include: { prodped: true } } },
      }),
      prisma.producto.findUnique({
        where: { IDProducto: productId },
        select: { stock: true },
      }),
    ]);

    expect(order?.total.toFixed(2)).toBe('20.00');
    expect(order?.pedidoinsumo?.prodped[0]?.subtotal.toFixed(2)).toBe('20.00');
    expect(product?.stock).toBe(3);
  });
});
