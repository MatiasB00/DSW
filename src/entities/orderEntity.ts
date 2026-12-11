import { Readable } from 'node:stream';

export interface OrderItemInput {
    IDProducto: number;
    cantidad: number;
}

export interface PrintOrderInput {
    cantCopias: number;
    faz: 'simple' | 'doble';
    tamanio: string;
    tipoColor: 'blanco y negro' | 'color';
    observacion?: string | null;
}

export const ORDER_STATUSES = ['en preparacion', 'entregado', 'cancelado'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const INITIAL_ORDER_STATUS: OrderStatus = 'en preparacion';

export interface CreateOrderInput {
    IDUsuario: number;
    fecha?: string;
    tipo: 'insumo' | 'impresion';
    items?: OrderItemInput[];
    impresion?: PrintOrderInput;
}

export interface UploadedPdf extends Readable {
    hapi?: {
        filename?: string;
    };
}