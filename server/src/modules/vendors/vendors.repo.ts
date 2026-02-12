import { q, qOne } from "../../db/query";
import { Vendor, VendorCreate, VendorUpdate } from "./vendors.types";

export async function listVendors(search?: string): Promise<Vendor[]> {
  if (search?.trim()) {
    const s = `%${search.trim()}%`;
    return q<Vendor>(
      `SELECT * FROM vendors
       WHERE first_name ILIKE $1 OR last_name ILIKE $1
       ORDER BY id DESC`,
      [s]
    );
  }
  return q<Vendor>(`SELECT * FROM vendors ORDER BY id DESC`);
}

export async function getVendor(id: number): Promise<Vendor | null> {
  return qOne<Vendor>(`SELECT * FROM vendors WHERE id = $1`, [id]);
}

export async function createVendor(input: VendorCreate): Promise<Vendor> {
  const row = await qOne<Vendor>(
    `INSERT INTO vendors (first_name, last_name, commission_pct, active)
     VALUES ($1,$2,$3,$4)
     RETURNING *`,
    [
      input.first_name,
      input.last_name,
      input.commission_pct ?? 0,
      input.active ?? true,
    ]
  );
  if (!row) throw new Error("Failed to create vendor");
  return row;
}

export async function updateVendor(id: number, patch: VendorUpdate): Promise<Vendor | null> {
  const fields: string[] = [];
  const values: any[] = [];
  let i = 1;

  if (patch.first_name !== undefined) { fields.push(`first_name = $${i++}`); values.push(patch.first_name); }
  if (patch.last_name !== undefined) { fields.push(`last_name = $${i++}`); values.push(patch.last_name); }
  if (patch.commission_pct !== undefined) { fields.push(`commission_pct = $${i++}`); values.push(patch.commission_pct); }
  if (patch.active !== undefined) { fields.push(`active = $${i++}`); values.push(patch.active); }

  if (fields.length === 0) return getVendor(id);

  values.push(id);
  return qOne<Vendor>(
    `UPDATE vendors SET ${fields.join(", ")}
     WHERE id = $${i}
     RETURNING *`,
    values
  );
}

export async function deleteVendor(id: number): Promise<boolean> {
  const row = await qOne<{ id: number }>(
    `DELETE FROM vendors WHERE id = $1 RETURNING id`,
    [id]
  );
  return !!row;
}

/** Asignación N:N */
export async function assignClientToVendor(vendorId: number, clientId: number): Promise<void> {
  await q(
    `INSERT INTO vendor_clients (vendor_id, client_id)
     VALUES ($1, $2)
     ON CONFLICT (vendor_id, client_id) DO NOTHING`,
    [vendorId, clientId]
  );
}

export async function unassignClientFromVendor(vendorId: number, clientId: number): Promise<boolean> {
  const row = await qOne<{ vendor_id: number }>(
    `DELETE FROM vendor_clients
     WHERE vendor_id = $1 AND client_id = $2
     RETURNING vendor_id`,
    [vendorId, clientId]
  );
  return !!row;
}

export async function listVendorClients(vendorId: number) {
  return q(
    `SELECT c.*
     FROM vendor_clients vc
     JOIN clients c ON c.id = vc.client_id
     WHERE vc.vendor_id = $1
     ORDER BY c.id DESC`,
    [vendorId]
  );
}
