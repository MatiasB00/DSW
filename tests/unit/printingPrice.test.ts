import { describe, expect, it } from 'vitest';
import { printSubtotalCents } from '../../src/shared/printingPrice.js';

describe('printSubtotalCents', () => {
  it('calculates the total for black-and-white copies', () => {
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

  it('uses the color price and rounds a fractional cent upward', () => {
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
