import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct,
} from "./products.repo";

export const productsRouter = Router();

// GET /api/products?search=&brand=&active=
productsRouter.get("/", async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const brand =
      typeof req.query.brand === "string" ? req.query.brand : undefined;
    const active =
      typeof req.query.active === "string" ? req.query.active : undefined;

    const rows = await listProducts({ search, brand, active });
    res.json({ ok: true, data: rows });
  } catch (e) {
    next(e);
  }
});

// GET /api/products/:id
productsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ ok: false, error: "Invalid id" });
    }

    const row = await getProduct(id);
    if (!row) {
      return res.status(404).json({ ok: false, error: "Product not found" });
    }

    res.json({ ok: true, data: row });
  } catch (e) {
    next(e);
  }
});

// POST /api/products
productsRouter.post("/", async (req, res, next) => {
  try {
    const body = req.body ?? {};

    if (!body.name || typeof body.name !== "string") {
      return res.status(400).json({ ok: false, error: "name is required" });
    }

    // size_ml
    if (
      body.size_ml !== undefined &&
      body.size_ml !== null &&
      !Number.isFinite(Number(body.size_ml))
    ) {
      return res
        .status(400)
        .json({ ok: false, error: "size_ml must be a number" });
    }

    // min_stock
    if (
      body.min_stock !== undefined &&
      body.min_stock !== null &&
      (!Number.isFinite(Number(body.min_stock)) ||
        Number(body.min_stock) < 0)
    ) {
      return res
        .status(400)
        .json({ ok: false, error: "min_stock must be a positive number" });
    }

    const created = await createProduct({
      sku: body.sku ?? null,
      name: body.name,
      brand: body.brand ?? null,
      size_ml:
        body.size_ml !== undefined && body.size_ml !== null
          ? Number(body.size_ml)
          : null,
      unit: body.unit ?? "unit",
      returnable: Boolean(body.returnable ?? false),
      cost: Number(body.cost ?? 0),
      price: Number(body.price ?? 0),
      active: body.active ?? true,
      min_stock: Number(body.min_stock ?? 0),
    });

    res.status(201).json({ ok: true, data: created });
  } catch (e: any) {
    if (
      String(e?.message || "").includes("duplicate key") &&
      String(e?.detail || "").includes("sku")
    ) {
      return res
        .status(409)
        .json({ ok: false, error: "SKU already exists" });
    }
    next(e);
  }
});

// PUT /api/products/:id
productsRouter.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ ok: false, error: "Invalid id" });
    }

    const patch = req.body ?? {};

    if (
      patch.min_stock !== undefined &&
      (!Number.isFinite(Number(patch.min_stock)) ||
        Number(patch.min_stock) < 0)
    ) {
      return res
        .status(400)
        .json({ ok: false, error: "min_stock must be a positive number" });
    }

    const updated = await updateProduct(id, patch);
    if (!updated) {
      return res.status(404).json({ ok: false, error: "Product not found" });
    }

    res.json({ ok: true, data: updated });
  } catch (e: any) {
    if (
      String(e?.message || "").includes("duplicate key") &&
      String(e?.detail || "").includes("sku")
    ) {
      return res
        .status(409)
        .json({ ok: false, error: "SKU already exists" });
    }
    next(e);
  }
});

// DELETE /api/products/:id
productsRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ ok: false, error: "Invalid id" });
    }

    const ok = await deleteProduct(id);
    if (!ok) {
      return res.status(404).json({ ok: false, error: "Product not found" });
    }

    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});
