export interface ProductoDTO {
  id?: number;
  nombre: string;
  descripcion: string;
  cantidad: number;
  precio: number;
}

export interface Producto extends ProductoDTO {
}

export interface PaginatedResponse<T> {
  content: T[];
  currentPage: number;
  totalPages: number;
  totalElements: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface FiltrosAvanzados {
  id?: string;
  nombre?: string;
  descripcion?: string;
  precioMin?: number;
  precioMax?: number;
  stockMin?: number;
  stockMax?: number;
}