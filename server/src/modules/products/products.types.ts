export type Product = {
  id: number;
  sku: string | null;
  name: string;
  brand: string | null;
  size_ml: number | null;
  unit: string;
  returnable: boolean;
  cost: string;  // pg NUMERIC viene como string
  price: string; // idem
  active: boolean;
  min_stock: string; // NUMERIC -> strin
  created_at: string;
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

export type ProductUpdate = Partial<ProductCreate>;
