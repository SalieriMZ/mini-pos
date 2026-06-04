import { api } from './client';
import type { Category, DashboardData, Product, Sale } from '../types';

// ── Categories ────────────────────────────────────────────────────────────────
export const getCategories  = ()                                          => api.get<Category[]>('/categories');
export const createCategory = (name: string)                              => api.post<Category>('/categories', { name });
export const deleteCategory = (id: number)                                => api.delete<void>(`/categories/${id}`);

// ── Products ──────────────────────────────────────────────────────────────────
export const getProducts    = (params?: { category_id?: number; active?: number }) => {
  const qs = params ? '?' + new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString() : '';
  return api.get<Product[]>(`/products${qs}`);
};
export const getProduct     = (id: number)                                => api.get<Product>(`/products/${id}`);
export const createProduct  = (body: Omit<Product, 'id' | 'category_name' | 'created_at' | 'updated_at'>) =>
  api.post<Product>('/products', body);
export const updateProduct  = (id: number, body: Partial<Omit<Product, 'id' | 'category_name' | 'created_at' | 'updated_at'>>) =>
  api.patch<Product>(`/products/${id}`, body);
export const deleteProduct  = (id: number)                                => api.delete<void>(`/products/${id}`);

// ── Sales ─────────────────────────────────────────────────────────────────────
export const getSales       = (limit = 50, offset = 0)                   =>
  api.get<{ data: Sale[]; total: number }>(`/sales?limit=${limit}&offset=${offset}`);
export const getSale        = (id: number)                               => api.get<Sale>(`/sales/${id}`);
export const createSale     = (items: { product_id: number; quantity: number }[]) =>
  api.post<Sale>('/sales', { items });

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const getDashboard   = ()                                         => api.get<DashboardData>('/dashboard');
