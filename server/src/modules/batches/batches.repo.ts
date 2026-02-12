import { q, qOne } from "../../db/query";
import { BatchCreate, ProductBatch } from "./batches.types";

export async function createBatch(input: BatchCreate): Promise<ProductBatch> {
const row = await qOne<ProductBatch>(
  `INSERT INTO product_batches
    (product_id, supplier_id, batch_code, expires_at, received_at, unit_cost, qty_received, notes)
   VALUES ($1,$2,$3,$4, COALESCE($5::date, CURRENT_DATE), $6,$7,$8)
   RETURNING *`,
  [
    input.product_id,
    input.supplier_id ?? null,
    input.batch_code ?? null,
    input.expires_at ?? null,
    input.received_at ?? null,
    input.unit_cost ?? null,
    input.qty_received,
    input.notes ?? null,
  ]
);


  if (!row) throw new Error("Failed to create batch");
  return row;
}

export async function listBatchesByProduct(productId: number) {
  return q(
    `SELECT *
     FROM product_batches
     WHERE product_id = $1
     ORDER BY expires_at ASC NULLS LAST, created_at DESC`,
    [productId]
  );
}

export async function listExpiringBatches(days: number) {
  return q(
    `SELECT pb.*, p.name AS product_name
     FROM product_batches pb
     JOIN products p ON p.id = pb.product_id
     WHERE pb.expires_at IS NOT NULL
       AND pb.expires_at <= CURRENT_DATE + $1::int
     ORDER BY pb.expires_at ASC`,
    [days]
  );
}
