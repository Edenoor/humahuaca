import { q, qOne } from "../../db/query";
import { Client, ClientCreate, ClientUpdate } from "./clients.types";

export async function listClients(search?: string): Promise<Client[]> {
  if (search?.trim()) {
    const s = `%${search.trim()}%`;
    return q<Client>(
      `SELECT * FROM clients
       WHERE name ILIKE $1 OR cuit ILIKE $1 OR email ILIKE $1
       ORDER BY id DESC`,
      [s]
    );
  }
  return q<Client>(`SELECT * FROM clients ORDER BY id DESC`);
}

export async function getClient(id: number): Promise<Client | null> {
  return qOne<Client>(`SELECT * FROM clients WHERE id = $1`, [id]);
}

export async function createClient(input: ClientCreate): Promise<Client> {
  const row = await qOne<Client>(
    `INSERT INTO clients (name, cuit, phone, email, address)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [input.name, input.cuit ?? null, input.phone ?? null, input.email ?? null, input.address ?? null]
  );
  if (!row) throw new Error("Failed to create client");
  return row;
}

export async function updateClient(id: number, patch: ClientUpdate): Promise<Client | null> {
  const fields: string[] = [];
  const values: any[] = [];
  let i = 1;

  if (patch.name !== undefined) { fields.push(`name = $${i++}`); values.push(patch.name); }
  if (patch.cuit !== undefined) { fields.push(`cuit = $${i++}`); values.push(patch.cuit); }
  if (patch.phone !== undefined) { fields.push(`phone = $${i++}`); values.push(patch.phone); }
  if (patch.email !== undefined) { fields.push(`email = $${i++}`); values.push(patch.email); }
  if (patch.address !== undefined) { fields.push(`address = $${i++}`); values.push(patch.address); }

  if (fields.length === 0) return getClient(id);

  values.push(id);
  return qOne<Client>(
    `UPDATE clients SET ${fields.join(", ")}
     WHERE id = $${i}
     RETURNING *`,
    values
  );
}

export async function deleteClient(id: number): Promise<boolean> {
  const row = await qOne<{ id: number }>(
    `DELETE FROM clients WHERE id = $1 RETURNING id`,
    [id]
  );
  return !!row;
}
