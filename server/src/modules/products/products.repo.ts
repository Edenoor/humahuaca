import { q, qOne } from "../../db/query";
import { Product, ProductCreate, ProductUpdate } from "./products.types";

export async function listProducts(opts: { search?: string; brand?: string; active?: string } = {}): Promise<Product[]> {
  const where: string[] = [];
  const params: any[] = [];
  let i = 1;

  if (opts.search?.trim()) {
    where.push(`(name ILIKE $${i} OR sku ILIKE $${i} OR brand ILIKE $${i})`);
    params.push(`%${opts.search.trim()}%`);
    i++;
  }

  if (opts.brand?.trim()) {
    where.push(`brand ILIKE $${i}`);
    params.push(opts.brand.trim());
    i++;
  }

  if (opts.active === "true" || opts.active === "false") {
    where.push(`active = $${i}`);
    params.push(opts.active === "true");
    i++;
  }

  const sql =
    `SELECT * FROM products
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY id DESC`;

  return q<Product>(sql, params);
}

export async function getProduct(id: number): Promise<Product | null> {
  return qOne<Product>(`SELECT * FROM products WHERE id = $1`, [id]);
}

export async function createProduct(input: ProductCreate): Promise<Product> {
  const row = await qOne<Product>(
    `INSERT INTO products (sku, name, brand, size_ml, unit, returnable, cost, price, active, min_stock)
VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)

     RETURNING *`,
    [
      input.sku ?? null,
      input.name,
      input.brand ?? null,
      input.size_ml ?? null,
      input.unit ?? "unit",
      input.returnable ?? false,
      input.cost ?? 0,
      input.price ?? 0,
      input.active ?? true,
      input.min_stock ?? 0

    ]
  );

  if (!row) throw new Error("Failed to create product");
  return row;
}

export async function updateProduct(id: number, patch: ProductUpdate): Promise<Product | null> {
  const fields: string[] = [];
  const values: any[] = [];
  let i = 1;

  if (patch.sku !== undefined) { fields.push(`sku = $${i++}`); values.push(patch.sku); }
  if (patch.name !== undefined) { fields.push(`name = $${i++}`); values.push(patch.name); }
  if (patch.brand !== undefined) { fields.push(`brand = $${i++}`); values.push(patch.brand); }
  if (patch.size_ml !== undefined) { fields.push(`size_ml = $${i++}`); values.push(patch.size_ml); }
  if (patch.unit !== undefined) { fields.push(`unit = $${i++}`); values.push(patch.unit); }
  if (patch.returnable !== undefined) { fields.push(`returnable = $${i++}`); values.push(patch.returnable); }
  if (patch.cost !== undefined) { fields.push(`cost = $${i++}`); values.push(patch.cost); }
  if (patch.price !== undefined) { fields.push(`price = $${i++}`); values.push(patch.price); }
  if (patch.active !== undefined) { fields.push(`active = $${i++}`); values.push(patch.active); }
if (patch.min_stock !== undefined) {
  fields.push(`min_stock = $${i++}`);
  values.push(patch.min_stock);
}

  if (fields.length === 0) return getProduct(id);

  values.push(id);
  return qOne<Product>(
    `UPDATE products SET ${fields.join(", ")}
     WHERE id = $${i}
     RETURNING *`,
    values
  );
}

export async function deleteProduct(id: number): Promise<boolean> {
  const row = await qOne<{ id: number }>(
    `DELETE FROM products WHERE id = $1 RETURNING id`,
    [id]
  );
  return !!row;
}
