export const MAX_MONEY_CENTS = 999_999_999_999;

export type MoneyInput = string | number | { toString(): string };

export class MoneyError extends Error {
  constructor(readonly reason: 'invalid-format' | 'out-of-range') {
    super(reason);
    this.name = 'MoneyError';
  }
}

export function toCents(value: MoneyInput): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value));
  if (!match) throw new MoneyError('invalid-format');
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents < 0 || cents > MAX_MONEY_CENTS) {
    throw new MoneyError('out-of-range');
  }
  return cents;
}
