import { Router } from "express";
import { q, qOne } from "../../db/query";

export const stockRouter = Router();

// POST /api/stock/movements
// body: { product_id, type: 'IN'|'OUT'|'ADJUST', qty, unit_cost?, supplier_id?, notes? }
stockRouter.post("/movements", async (req, res, next) => {
  try {
    const { product_id, type, qty, unit_cost, supplier_id, notes } = req.body ?? {};

    const productId = Number(product_id);
    const qQty = Number(qty);

    if (!Number.isFinite(productId)) return res.status(400).json({ ok: false, error: "product_id is required" });
    if (!["IN", "OUT", "ADJUST"].includes(type)) return res.status(400).json({ ok: false, error: "type must be IN|OUT|ADJUST" });
    if (!Number.isFinite(qQty) || qQty <= 0) return res.status(400).json({ ok: false, error: "qty must be > 0" });

    const row = await qOne(
      `INSERT INTO stock_movements (product_id, type, qty, unit_cost, supplier_id, notes)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [
        productId,
        type,
        qQty,
        unit_cost ?? null,
        supplier_id ?? null,
        notes ?? null,
      ]
    );

    res.status(201).json({ ok: true, data: row });
  } catch (e) { next(e); }
});

// GET /api/stock/summary
stockRouter.get("/summary", async (_req, res, next) => {
  try {
    const rows = await q(
      `SELECT * FROM v_stock_summary ORDER BY name ASC`
    );
    res.json({ ok: true, data: rows });
  } catch (e) { next(e); }
});

// GET /api/stock/below-min
// devuelve productos cuyo stock actual < min_stock
stockRouter.get("/below-min", async (_req, res, next) => {
  try {
    const rows = await q(
      `SELECT
         p.id AS product_id,
         p.name,
         p.sku,
         p.brand,
         p.min_stock,
         COALESCE(v.stock, 0) AS stock
       FROM products p
       LEFT JOIN v_stock_summary v ON v.product_id = p.id
       WHERE COALESCE(v.stock, 0) < p.min_stock
       ORDER BY (p.min_stock - COALESCE(v.stock, 0)) DESC, p.name ASC`
    );

    res.json({ ok: true, data: rows });
  } catch (e) {
    next(e);
  }
});
