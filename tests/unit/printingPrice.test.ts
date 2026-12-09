import { describe, expect, it } from 'vitest';
import { printSubtotalCents } from '../../src/shared/printingPrice.js';

describe('printSubtotalCents', () => {
  it('calcula el total de copias en blanco y negro', () => {
    const total = printSubtotalCents(
      10,
      {
        precioTamanio: 5,
        precioByN: 1,
        precioColor: 2,
        factorGanancia: 1.2,
      },
      'blanco y negro',
    );

    expect(total).toBe(7200);
  });

  it('usa el precio color y redondea una fracción de centavo hacia arriba', () => {
    const total = printSubtotalCents(
      1,
      {
        precioTamanio: 0,
        precioByN: 0.02,
        precioColor: 0.01,
        factorGanancia: 1.5,
      },
      'color',
    );

    expect(total).toBe(2);
  });
});
