// ── Domain types ──────────────────────────────────────────────────────────────

export interface Category {
  id: number;
  name: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;        // CLP, stored as integer (no centavos)
  stock: number;
  category_id: number;
  category_name?: string;
  sku: string | null;
  active: number;       // 1 | 0
  created_at: string;
  updated_at: string;
}

export interface SaleItem {
  id: number;
  sale_id: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Sale {
  id: number;
  subtotal: number;
  iva_amount: number;
  total: number;
  created_at: string;
  items?: SaleItem[];
}

// ── Request body types ────────────────────────────────────────────────────────

export interface CreateProductBody {
  name: string;
  price: number;
  stock: number;
  category_id: number;
  sku?: string;
}

export interface UpdateProductBody {
  name?: string;
  price?: number;
  stock?: number;
  category_id?: number;
  sku?: string;
  active?: number;
}

export interface CartItem {
  product_id: number;
  quantity: number;
}

export interface CreateSaleBody {
  items: CartItem[];
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export interface DashboardData {
  today_sales_count: number;
  today_total: number;
  top_products: { product_id: number; name: string; total_sold: number }[];
  low_stock: { id: number; name: string; stock: number }[];
}
