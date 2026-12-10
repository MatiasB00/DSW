import Boom from '@hapi/boom';
import { MAX_MONEY_CENTS, MoneyInput, toCents } from './money.js';

export interface PrintingPrice {
  precioTamanio: MoneyInput;
  precioByN: MoneyInput;
  precioColor: MoneyInput;
  factorGanancia: MoneyInput;
}

export type PrintingColor = 'blanco y negro' | 'color';

export function printSubtotalCents(
  copies: number,
  price: PrintingPrice,
  colorType: PrintingColor,
): number {
  const sizePriceCents = toCents(price.precioTamanio);
  const copyPriceCents = toCents(
    colorType === 'color' ? price.precioColor : price.precioByN,
  );
  const factorHundredths = toCents(price.factorGanancia);
  const subtotalCents =
    (BigInt(copies) * BigInt(sizePriceCents + copyPriceCents) *
      BigInt(factorHundredths) + 50n) / 100n;

  if (subtotalCents > BigInt(MAX_MONEY_CENTS)) {
    throw Boom.badRequest('El subtotal del pedido supera el máximo permitido.');
  }
  return Number(subtotalCents);
}
