export interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
  category?: string;
  description?: string;
  thumbnail?: string;
}

export interface ProductosResponse {
  products: Producto[];
  total: number;
  skip: number;
  limit: number;
}

export type ProductoEliminado = Producto & {
  isDeleted: boolean;
  deletedOn: string;
};
