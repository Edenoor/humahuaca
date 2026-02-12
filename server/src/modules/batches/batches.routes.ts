import { Router } from "express";
import {
  createBatch,
  listBatchesByProduct,
  listExpiringBatches,
} from "./batches.repo";
import { getProduct } from "../products/products.repo";

export const batchesRouter = Router();

/**
 * POST /api/batches
 * Ingreso de mercadería por lote (con vencimiento)
 */
batchesRouter.post("/", async (req, res, next) => {
  try {
    const {
      product_id,
      supplier_id,
      batch_code,
      expires_at,
      received_at,
      unit_cost,
      qty_received,
      notes,
    } = req.body ?? {};

    const productId = Number(product_id);
    if (!Number.isFinite(productId)) {
      return res.status(400).json({ ok: false, error: "product_id is required" });
    }

    const qty = Number(qty_received);
    if (!Number.isFinite(qty) || qty <= 0) {
      return res
        .status(400)
        .json({ ok: false, error: "qty_received must be > 0" });
    }

    // validar que exista el producto
    const product = await getProduct(productId);
    if (!product) {
      return res.status(404).json({ ok: false, error: "Product not found" });
    }

    const created = await createBatch({
      product_id: productId,
      supplier_id: supplier_id ?? null,
      batch_code: batch_code ?? null,
      expires_at: expires_at ?? null,
received_at: received_at || undefined,

      unit_cost: unit_cost ?? null,
      qty_received: qty,
      notes: notes ?? null,
    });

    res.status(201).json({ ok: true, data: created });
  } catch (e) {
    next(e);
  }
});

/**
 * GET /api/batches?product_id=1
 * Listar lotes de un producto (ordenados por vencimiento)
 */
batchesRouter.get("/", async (req, res, next) => {
  try {
    const productId = Number(req.query.product_id);
    if (!Number.isFinite(productId)) {
      return res
        .status(400)
        .json({ ok: false, error: "product_id query param required" });
    }

    const rows = await listBatchesByProduct(productId);
    res.json({ ok: true, data: rows });
  } catch (e) {
    next(e);
  }
});

/**
 * GET /api/batches/expiring?days=30
 * Lotes que vencen en X días
 */
batchesRouter.get("/expiring", async (req, res, next) => {
  try {
    const days = Number(req.query.days ?? 30);
    if (!Number.isFinite(days) || days <= 0) {
      return res
        .status(400)
        .json({ ok: false, error: "days must be > 0" });
    }

    const rows = await listExpiringBatches(days);
    res.json({ ok: true, data: rows });
  } catch (e) {
    next(e);
  }
});
