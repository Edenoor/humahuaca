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
  expires_at?: string | null; // YYYY-MM-DD
  received_at?: string;
  unit_cost?: number;
  qty_received: number;
  notes?: string | null;
};
