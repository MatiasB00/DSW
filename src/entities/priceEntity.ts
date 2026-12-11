export interface ProductPriceEntry {
  IDProducto: number;
  fechaDesde: Date;
  valor: number | string | { toString(): string };
}

export interface PriceInput {
  valor: number;
}