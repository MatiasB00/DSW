import { Prisma } from '../../generated/prisma/client.js';

export type RepositoryConstraint = 'unique' | 'foreign-key';

export class RepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RepositoryError';
  }
}

export class RepositoryFailureError extends RepositoryError {
  constructor(readonly originalError: unknown) {
    super('A database operation failed.');
    this.name = 'RepositoryFailureError';
  }
}

export class RepositoryConstraintError extends RepositoryError {
  constructor(readonly constraint: RepositoryConstraint) {
    super(`A database constraint was violated: ${constraint}.`);
    this.name = 'RepositoryConstraintError';
  }
}

export type OrderRepositoryErrorCode =
  | 'user-not-found'
  | 'items-required'
  | 'product-not-found'
  | 'insufficient-stock'
  | 'product-price-not-found'
  | 'print-details-required'
  | 'printing-price-not-found';

export class OrderRepositoryError extends Error {
  constructor(
    readonly code: OrderRepositoryErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'OrderRepositoryError';
  }
}

export function toRepositoryError(error: unknown): unknown {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return error;

  if (error.code === 'P2002') {
    return new RepositoryConstraintError('unique');
  }
  if (error.code === 'P2003') {
    return new RepositoryConstraintError('foreign-key');
  }
  return new RepositoryFailureError(error);
}
