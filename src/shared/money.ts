import Boom from '@hapi/boom';

export const MAX_MONEY_CENTS = 999_999_999_999;

export type MoneyInput = string | number | { toString(): string };

export function toCents(value: MoneyInput): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value));
  if (!match) throw Boom.badRequest('El importe debe tener hasta dos decimales.');
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents < 0 || cents > MAX_MONEY_CENTS) {
    throw Boom.badRequest('El importe ingresado está fuera de los límites permitidos.');
  }
  return cents;
}
