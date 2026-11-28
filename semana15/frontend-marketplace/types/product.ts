export interface Category {
  id: number;
  nombre: string;
  totalProductos?: number;
}

export interface Product {
  id: number;
  nombre: string;
  precio: number | string;
  descripcion?: string;
  imageUrl?: string | null;
  categoryId?: number | null;
  category?: Pick<Category, 'id' | 'nombre'> | null;
  createdAt?: string;
  updatedAt?: string;
}

export type Role = 'ADMIN' | 'CUSTOMER';

export interface SessionUser {
  id: number;
  nombre: string;
  email: string;
  role: Role;
}

export interface AuthData {
  token: string;
  user: SessionUser;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
