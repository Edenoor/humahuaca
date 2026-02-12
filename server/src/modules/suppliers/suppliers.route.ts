import { Router } from "express";
import {
  createSupplier,
  deleteSupplier,
  getSupplier,
  listSuppliers,
  updateSupplier,
} from "./suppliers.repo";

export const suppliersRouter = Router();

// GET /api/suppliers?search=
suppliersRouter.get("/", async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const rows = await listSuppliers(search);
    res.json({ ok: true, data: rows });
  } catch (e) {
    next(e);
  }
});

// GET /api/suppliers/:id
suppliersRouter.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ ok: false, error: "Invalid id" });

    const row = await getSupplier(id);
    if (!row) return res.status(404).json({ ok: false, error: "Supplier not found" });

    res.json({ ok: true, data: row });
  } catch (e) {
    next(e);
  }
});

// POST /api/suppliers
suppliersRouter.post("/", async (req, res, next) => {
  try {
    const { name, cuit, phone, email, address } = req.body ?? {};
    if (!name || typeof name !== "string") {
      return res.status(400).json({ ok: false, error: "name is required" });
    }

    const created = await createSupplier({ name, cuit, phone, email, address });
    res.status(201).json({ ok: true, data: created });
  } catch (e) {
    next(e);
  }
});

// PUT /api/suppliers/:id
suppliersRouter.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ ok: false, error: "Invalid id" });

    const updated = await updateSupplier(id, req.body ?? {});
    if (!updated) return res.status(404).json({ ok: false, error: "Supplier not found" });

    res.json({ ok: true, data: updated });
  } catch (e) {
    next(e);
  }
});

// DELETE /api/suppliers/:id
suppliersRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ ok: false, error: "Invalid id" });

    const ok = await deleteSupplier(id);
    if (!ok) return res.status(404).json({ ok: false, error: "Supplier not found" });

    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});
