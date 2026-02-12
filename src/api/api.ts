// src/api/api.ts

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

/* =========================
   Tipos
========================= */

// Products
export type Product = {
  id: number;
  sku: string | null;
  name: string;
  brand: string | null;
  price: string; // NUMERIC -> string
  active: boolean;
  min_stock?: string;
};

export type ProductCreate = {
  sku?: string | null;
  name: string;
  brand?: string | null;
  size_ml?: number | null;
  unit?: string;
  returnable?: boolean;
  cost?: number;
  price?: number;
  active?: boolean;
  min_stock?: number;
};

// Suppliers
export type Supplier = {
  id: number;
  name: string;
  cuit: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
};

export type SupplierCreate = {
  name: string;
  cuit?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
};

// Vendors
export type Vendor = {
  id: number;
  first_name: string;
  last_name: string;
  commission_pct: string; // NUMERIC -> string
  active: boolean;
  created_at: string;
};

export type VendorCreate = {
  first_name: string;
  last_name: string;
  commission_pct?: number;
  active?: boolean;
};

// Stock summary
export type StockSummary = {
  product_id: number;
  name: string;
  stock: string; // NUMERIC -> string
};

// 🔴 STOCK BAJO MÍNIMO
export type BelowMinRow = {
  product_id: number;
  name: string;
  sku: string | null;
  brand: string | null;
  stock: string;     // NUMERIC -> string
  min_stock: string; // NUMERIC -> string
};

// Batches / Compras (product_batches)
export type ProductBatch = {
  id: number;
  product_id: number;
  supplier_id: number | null;
  batch_code: string | null;
  expires_at: string | null;
  received_at: string;
  unit_cost: string | null;
  qty_received: string;
  notes: string | null;
  created_at: string;
};

export type BatchCreate = {
  product_id: number;
  supplier_id?: number | null;
  batch_code?: string | null;
  expires_at?: string | null;
  received_at?: string | null;
  unit_cost?: number;
  qty_received: number;
  notes?: string | null;
};

export type ExpiringBatch = ProductBatch & { product_name: string };

/* =========================
   Helpers
========================= */

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = json?.error || `API error ${res.status}`;
    throw new Error(msg);
  }

  return (json?.data as T) ?? ([] as unknown as T);
}

async function apiPost<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = json?.error || `API error ${res.status}`;
    throw new Error(msg);
  }

  return (json?.data as T) ?? (null as T);
}

/* =========================
   Products
========================= */

export async function getProducts(): Promise<Product[]> {
  return apiGet<Product[]>("/api/products");
}

export async function createProduct(input: ProductCreate): Promise<Product> {
  return apiPost<Product>("/api/products", input);
}

/* =========================
   Suppliers
========================= */

export async function getSuppliers(): Promise<Supplier[]> {
  return apiGet<Supplier[]>("/api/suppliers");
}

export async function createSupplier(
  input: SupplierCreate
): Promise<Supplier> {
  return apiPost<Supplier>("/api/suppliers", input);
}

/* =========================
   Vendors
========================= */

export async function createVendor(input: VendorCreate): Promise<Vendor> {
  return apiPost<Vendor>("/api/vendors", input);
}

/* =========================
   Stock
========================= */

export async function getStockSummary(): Promise<StockSummary[]> {
  return apiGet<StockSummary[]>("/api/stock/summary");
}

// 🔴 STOCK BAJO MÍNIMO
export async function getBelowMin(): Promise<BelowMinRow[]> {
  return apiGet<BelowMinRow[]>("/api/stock/below-min");
}

/* =========================
   Batches / Compras
========================= */

export async function createBatch(
  input: BatchCreate
): Promise<ProductBatch> {
  return apiPost<ProductBatch>("/api/batches", input);
}

export async function getBatchesByProduct(
  productId: number
): Promise<ProductBatch[]> {
  return apiGet<ProductBatch[]>(
    `/api/batches?product_id=${productId}`
  );
}

export async function getExpiringBatches(
  days = 30
): Promise<ExpiringBatch[]> {
  return apiGet<ExpiringBatch[]>(
    `/api/batches/expiring?days=${days}`
  );
}
