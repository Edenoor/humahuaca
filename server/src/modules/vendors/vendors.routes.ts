import { Router } from "express";
import {
  assignClientToVendor,
  createVendor,
  deleteVendor,
  getVendor,
  listVendorClients,
  listVendors,
  unassignClientFromVendor,
  updateVendor,
} from "./vendors.repo";
import { getClient } from "../clients/clients.repo";

export const vendorsRouter = Router();

vendorsRouter.get("/", async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const rows = await listVendors(search);
    res.json({ ok: true, data: rows });
  } catch (e) { next(e); }
});

vendorsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ ok: false, error: "Invalid id" });

    const row = await getVendor(id);
    if (!row) return res.status(404).json({ ok: false, error: "Vendor not found" });

    res.json({ ok: true, data: row });
  } catch (e) { next(e); }
});

vendorsRouter.post("/", async (req, res, next) => {
  try {
    const { first_name, last_name, commission_pct, active } = req.body ?? {};
    if (!first_name || typeof first_name !== "string") return res.status(400).json({ ok: false, error: "first_name is required" });
    if (!last_name || typeof last_name !== "string") return res.status(400).json({ ok: false, error: "last_name is required" });

    const created = await createVendor({
      first_name,
      last_name,
      commission_pct: commission_pct ?? 0,
      active: active ?? true,
    });

    res.status(201).json({ ok: true, data: created });
  } catch (e) { next(e); }
});

vendorsRouter.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ ok: false, error: "Invalid id" });

    const updated = await updateVendor(id, req.body ?? {});
    if (!updated) return res.status(404).json({ ok: false, error: "Vendor not found" });

    res.json({ ok: true, data: updated });
  } catch (e) { next(e); }
});

vendorsRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ ok: false, error: "Invalid id" });

    const ok = await deleteVendor(id);
    if (!ok) return res.status(404).json({ ok: false, error: "Vendor not found" });

    res.json({ ok: true });
  } catch (e) { next(e); }
});

/** Asignar cliente a vendedor */
vendorsRouter.post("/:id/assign-client", async (req, res, next) => {
  try {
    const vendorId = Number(req.params.id);
    const clientId = Number(req.body?.client_id);

    if (!Number.isFinite(vendorId)) return res.status(400).json({ ok: false, error: "Invalid vendor id" });
    if (!Number.isFinite(clientId)) return res.status(400).json({ ok: false, error: "client_id is required" });

    const vendor = await getVendor(vendorId);
    if (!vendor) return res.status(404).json({ ok: false, error: "Vendor not found" });

    const client = await getClient(clientId);
    if (!client) return res.status(404).json({ ok: false, error: "Client not found" });

    await assignClientToVendor(vendorId, clientId);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

/** Desasignar */
vendorsRouter.post("/:id/unassign-client", async (req, res, next) => {
  try {
    const vendorId = Number(req.params.id);
    const clientId = Number(req.body?.client_id);

    if (!Number.isFinite(vendorId)) return res.status(400).json({ ok: false, error: "Invalid vendor id" });
    if (!Number.isFinite(clientId)) return res.status(400).json({ ok: false, error: "client_id is required" });

    const ok = await unassignClientFromVendor(vendorId, clientId);
    res.json({ ok: true, removed: ok });
  } catch (e) { next(e); }
});

/** Listar clientes del vendedor */
vendorsRouter.get("/:id/clients", async (req, res, next) => {
  try {
    const vendorId = Number(req.params.id);
    if (!Number.isFinite(vendorId)) return res.status(400).json({ ok: false, error: "Invalid vendor id" });

    const vendor = await getVendor(vendorId);
    if (!vendor) return res.status(404).json({ ok: false, error: "Vendor not found" });

    const rows = await listVendorClients(vendorId);
    res.json({ ok: true, data: rows });
  } catch (e) { next(e); }
});
