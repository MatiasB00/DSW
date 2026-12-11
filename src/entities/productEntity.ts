export interface ProductInput {
  nombre: string;
  descripcion: string;
  stock?: number;
  IDProveedor?: number | null;
  IDCategoria?: number | null;
}