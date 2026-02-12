import React, { useEffect, useMemo, useState } from "react";
import { X, Search } from "lucide-react";
import { getProducts, getStockSummary, getBatchesByProduct } from "../api/api";
import type { Product, StockSummary, ProductBatch } from "../api/api";

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

type Props = {
  open: boolean;
  onClose: () => void;
};

type Row = {
  id: number;
  sku: string | null;
  name: string;
  brand: string | null;
  price: number;
  stock: number;

  // vencimiento (mínimo)
  nearestExpiry: string | null;
  expiryStatus: "OK" | "POR VENCER" | "VENCIDO" | "SIN FECHA";
};

function parseDate(dateStr: string) {
  // dateStr puede venir "YYYY-MM-DD" o ISO
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? null : d;
}

function daysDiff(from: Date, to: Date) {
  const ms = to.getTime() - from.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function getExpiryStatus(expiresAt: string | null): Row["expiryStatus"] {
  if (!expiresAt) return "SIN FECHA";
  const d = parseDate(expiresAt);
  if (!d) return "SIN FECHA";

  const today = new Date();
  const diff = daysDiff(today, d);

  if (diff < 0) return "VENCIDO";
  if (diff <= 30) return "POR VENCER";
  return "OK";
}

function fmtDate(expiresAt: string | null) {
  if (!expiresAt) return "-";
  const d = parseDate(expiresAt);
  if (!d) return "-";
  return d.toLocaleDateString("es-AR");
}

function StatusPill({ status }: { status: Row["expiryStatus"] }) {
  const cls =
    status === "OK"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "POR VENCER"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : status === "VENCIDO"
      ? "bg-red-50 text-red-700 border-red-200"
      : "bg-slate-50 text-slate-600 border-slate-200";

  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold", cls)}>
      {status}
    </span>
  );
}

export default function InventoryModal({ open, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [stock, setStock] = useState<StockSummary[]>([]);
  const [query, setQuery] = useState("");

  // cache de lotes por producto (para no re-consultar)
  const [batchesMap, setBatchesMap] = useState<Record<number, ProductBatch[]>>(
    {}
  );

  // detalle de lotes (modal interno)
  const [selectedProduct, setSelectedProduct] = useState<Row | null>(null);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [batchesError, setBatchesError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [p, s] = await Promise.all([getProducts(), getStockSummary()]);
        setProducts(p);
        setStock(s);

        // reseteamos cache de lotes al abrir, opcional
        setBatchesMap({});
      } catch (e: any) {
        setError(e?.message || "Error cargando inventario.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [open]);

  const rows: Row[] = useMemo(() => {
    const stockMap = new Map<number, number>();
    stock.forEach((x) => stockMap.set(x.product_id, Number(x.stock)));

    const norm = query.trim().toLowerCase();

    return products
      .map((p) => {
        const productBatches = batchesMap[p.id] ?? [];

        // buscamos la fecha más cercana (mínima) entre los lotes que tengan expires_at
        const expDates = productBatches
          .map((b) => b.expires_at)
          .filter(Boolean) as string[];

        expDates.sort((a, b) => {
          const da = parseDate(a)?.getTime() ?? Infinity;
          const db = parseDate(b)?.getTime() ?? Infinity;
          return da - db;
        });

        const nearestExpiry = expDates[0] ?? null;

        return {
          id: p.id,
          sku: p.sku,
          name: p.name,
          brand: p.brand,
          price: Number(p.price ?? 0),
          stock: stockMap.get(p.id) ?? 0,
          nearestExpiry,
          expiryStatus: getExpiryStatus(nearestExpiry),
        };
      })
      .filter((r) => {
        if (!norm) return true;
        return (
          (r.sku ?? "").toLowerCase().includes(norm) ||
          r.name.toLowerCase().includes(norm) ||
          (r.brand ?? "").toLowerCase().includes(norm)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products, stock, query, batchesMap]);

  const productsCount = rows.length;
  const totalStock = rows.reduce((acc, r) => acc + r.stock, 0);

  async function ensureBatchesLoaded(productId: number) {
    if (batchesMap[productId]) return;

    setLoadingBatches(true);
    setBatchesError(null);
    try {
      const batches = await getBatchesByProduct(productId);
      setBatchesMap((prev) => ({ ...prev, [productId]: batches }));
    } catch (e: any) {
      setBatchesError(e?.message || "Error cargando lotes.");
    } finally {
      setLoadingBatches(false);
    }
  }

  async function openBatches(row: Row) {
    setSelectedProduct(row);
    await ensureBatchesLoaded(row.id);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90]">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className={cn(
            "w-full max-w-6xl rounded-3xl overflow-hidden",
            "border border-black/10 bg-white/75 backdrop-blur-2xl shadow-2xl"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Inventario"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
            <div className="min-w-0">
              <div className="text-sm text-slate-500">Stock</div>
              <div className="mt-0.5 text-lg font-semibold text-slate-900">
                Inventario
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Productos: <b>{productsCount}</b> • Stock total: <b>{totalStock}</b>
              </div>
            </div>

            <button
              onClick={onClose}
              className="rounded-xl border border-black/5 bg-white/70 p-2 text-slate-600 hover:text-slate-900 hover:bg-white transition"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          {/* Toolbar */}
          <div className="px-6 py-4 border-b border-black/5 flex items-center justify-between gap-4">
            <div className="relative max-w-md w-full">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por SKU, producto o marca..."
                className={cn(
                  "w-full rounded-xl border border-black/10 bg-white/70",
                  "pl-9 pr-3 py-2 text-sm text-slate-800 placeholder:text-slate-400",
                  "outline-none focus:border-sky-400/50 focus:ring-2 focus:ring-sky-300/30"
                )}
              />
            </div>

            <button
              onClick={() => setBatchesMap({})}
              className="rounded-xl border border-black/10 bg-white/70 px-4 py-2 text-sm text-slate-700 hover:bg-white transition"
              title="Recalcular vencimientos (recarga lotes al abrir detalle)"
            >
              Refrescar vencimientos
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5">
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="text-sm text-slate-600">Cargando...</div>
            ) : (
              <div className="overflow-auto rounded-2xl border border-black/5 bg-white/60">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-white/80 backdrop-blur">
                    <tr className="text-left text-slate-600">
                      <th className="px-4 py-3 border-b border-black/5">SKU</th>
                      <th className="px-4 py-3 border-b border-black/5">Producto</th>
                      <th className="px-4 py-3 border-b border-black/5">Marca</th>
                      <th className="px-4 py-3 border-b border-black/5 text-right">Precio</th>
                      <th className="px-4 py-3 border-b border-black/5 text-right">Stock</th>
                      <th className="px-4 py-3 border-b border-black/5">Vence</th>
                      <th className="px-4 py-3 border-b border-black/5">Estado</th>
                      <th className="px-4 py-3 border-b border-black/5 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id} className="text-slate-800 hover:bg-white/70 transition">
                        <td className="px-4 py-3 border-b border-black/5">{r.sku ?? "-"}</td>
                        <td className="px-4 py-3 border-b border-black/5 font-medium">{r.name}</td>
                        <td className="px-4 py-3 border-b border-black/5">{r.brand ?? "-"}</td>
                        <td className="px-4 py-3 border-b border-black/5 text-right">
                          {Number.isFinite(r.price)
                            ? r.price.toLocaleString("es-AR", {
                                style: "currency",
                                currency: "ARS",
                                maximumFractionDigits: 0,
                              })
                            : "-"}
                        </td>
                        <td className="px-4 py-3 border-b border-black/5 text-right font-semibold">{r.stock}</td>
                        <td className="px-4 py-3 border-b border-black/5">{fmtDate(r.nearestExpiry)}</td>
                        <td className="px-4 py-3 border-b border-black/5">
                          <StatusPill status={r.expiryStatus} />
                        </td>
                        <td className="px-4 py-3 border-b border-black/5 text-right">
                          <button
                            onClick={() => openBatches(r)}
                            className="rounded-xl border border-black/10 bg-white/70 px-3 py-1.5 text-xs text-slate-700 hover:bg-white transition"
                          >
                            Ver lotes
                          </button>
                        </td>
                      </tr>
                    ))}

                    {rows.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                          Sin resultados
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-black/5 flex items-center justify-end">
            <button
              onClick={onClose}
              className="rounded-xl border border-black/10 bg-white/70 px-4 py-2 text-sm text-slate-700 hover:bg-white transition"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>

      {/* Modal interno: detalle de lotes */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[95]">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setSelectedProduct(null)}
          />
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-3xl rounded-3xl overflow-hidden border border-black/10 bg-white/80 backdrop-blur-2xl shadow-2xl">
              <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
                <div className="min-w-0">
                  <div className="text-sm text-slate-500">Lotes</div>
                  <div className="mt-0.5 text-lg font-semibold text-slate-900 truncate">
                    {selectedProduct.name}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-xl border border-black/5 bg-white/70 p-2 text-slate-600 hover:text-slate-900 hover:bg-white transition"
                  aria-label="Cerrar"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="px-6 py-5">
                {batchesError && (
                  <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {batchesError}
                  </div>
                )}

                {loadingBatches ? (
                  <div className="text-sm text-slate-600">Cargando lotes...</div>
                ) : (
                  <div className="overflow-auto rounded-2xl border border-black/5 bg-white/60">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-white/80 backdrop-blur">
                        <tr className="text-left text-slate-600">
                          <th className="px-4 py-3 border-b border-black/5">Lote</th>
                          <th className="px-4 py-3 border-b border-black/5">Vence</th>
                          <th className="px-4 py-3 border-b border-black/5 text-right">Cantidad</th>
                          <th className="px-4 py-3 border-b border-black/5">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(batchesMap[selectedProduct.id] ?? []).map((b) => (
                          <tr key={b.id} className="text-slate-800 hover:bg-white/70 transition">
                            <td className="px-4 py-3 border-b border-black/5">{b.batch_code ?? "-"}</td>
                            <td className="px-4 py-3 border-b border-black/5">{fmtDate(b.expires_at)}</td>
                            <td className="px-4 py-3 border-b border-black/5 text-right">{Number(b.qty_received)}</td>
                            <td className="px-4 py-3 border-b border-black/5">
                              <StatusPill status={getExpiryStatus(b.expires_at)} />
                            </td>
                          </tr>
                        ))}

                        {(batchesMap[selectedProduct.id] ?? []).length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                              Sin lotes cargados para este producto.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-black/5 flex justify-end">
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-xl border border-black/10 bg-white/70 px-4 py-2 text-sm text-slate-700 hover:bg-white transition"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
