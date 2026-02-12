import { Router } from "express";
import { createClient, deleteClient, getClient, listClients, updateClient } from "./clients.repo";

export const clientsRouter = Router();

clientsRouter.get("/", async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const rows = await listClients(search);
    res.json({ ok: true, data: rows });
  } catch (e) { next(e); }
});

clientsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ ok: false, error: "Invalid id" });

    const row = await getClient(id);
    if (!row) return res.status(404).json({ ok: false, error: "Client not found" });

    res.json({ ok: true, data: row });
  } catch (e) { next(e); }
});

clientsRouter.post("/", async (req, res, next) => {
  try {
    const { name, cuit, phone, email, address } = req.body ?? {};
    if (!name || typeof name !== "string") return res.status(400).json({ ok: false, error: "name is required" });

    const created = await createClient({ name, cuit, phone, email, address });
    res.status(201).json({ ok: true, data: created });
  } catch (e) { next(e); }
});

clientsRouter.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ ok: false, error: "Invalid id" });

    const updated = await updateClient(id, req.body ?? {});
    if (!updated) return res.status(404).json({ ok: false, error: "Client not found" });

    res.json({ ok: true, data: updated });
  } catch (e) { next(e); }
});

clientsRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ ok: false, error: "Invalid id" });

    const ok = await deleteClient(id);
    if (!ok) return res.status(404).json({ ok: false, error: "Client not found" });

    res.json({ ok: true });
  } catch (e) { next(e); }
});
