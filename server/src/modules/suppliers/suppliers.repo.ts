import { q, qOne } from "../../db/query";
import { Supplier, SupplierCreate, SupplierUpdate } from "./suppliers.types";

export async function listSuppliers(search?: string): Promise<Supplier[]> {
  if (search?.trim()) {
    const s = `%${search.trim()}%`;
    return q<Supplier>(
      `SELECT * FROM suppliers
       WHERE name ILIKE $1 OR cuit ILIKE $1 OR email ILIKE $1
       ORDER BY id DESC`,
      [s]
    );
  }

  return q<Supplier>(`SELECT * FROM suppliers ORDER BY id DESC`);
}

export async function getSupplier(id: number): Promise<Supplier | null> {
  return qOne<Supplier>(`SELECT * FROM suppliers WHERE id = $1`, [id]);
}

export async function createSupplier(input: SupplierCreate): Promise<Supplier> {
  const row = await qOne<Supplier>(
    `INSERT INTO suppliers (name, cuit, phone, email, address)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      input.name,
      input.cuit ?? null,
      input.phone ?? null,
      input.email ?? null,
      input.address ?? null,
    ]
  );

  if (!row) throw new Error("Failed to create supplier");
  return row;
}

export async function updateSupplier(id: number, patch: SupplierUpdate): Promise<Supplier | null> {
  // Update dinámico, sin pisar campos no enviados
  const fields: string[] = [];
  const values: any[] = [];
  let i = 1;

  if (patch.name !== undefined) { fields.push(`name = $${i++}`); values.push(patch.name); }
  if (patch.cuit !== undefined) { fields.push(`cuit = $${i++}`); values.push(patch.cuit); }
  if (patch.phone !== undefined) { fields.push(`phone = $${i++}`); values.push(patch.phone); }
  if (patch.email !== undefined) { fields.push(`email = $${i++}`); values.push(patch.email); }
  if (patch.address !== undefined) { fields.push(`address = $${i++}`); values.push(patch.address); }

  if (fields.length === 0) return getSupplier(id);

  values.push(id);
  return qOne<Supplier>(
    `UPDATE suppliers SET ${fields.join(", ")}
     WHERE id = $${i}
     RETURNING *`,
    values
  );
}

export async function deleteSupplier(id: number): Promise<boolean> {
  const row = await qOne<{ id: number }>(
    `DELETE FROM suppliers WHERE id = $1 RETURNING id`,
    [id]
  );
  return !!row;
}
