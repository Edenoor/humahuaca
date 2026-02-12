import React, { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { getBelowMin } from "../api/api";
import type { BelowMinRow } from "../api/api";

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

type Props = {
  open: boolean;
  onClose: () => void;
};

function n(v: string | number | null | undefined) {
  const x = Number(v ?? 0);
  return Number.isFinite(x) ? x : 0;
}

export default function BelowMinModal({ open, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<BelowMinRow[]>([]);

  useEffect(() => {
    if (!open) return;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getBelowMin();
        setRows(data);
      } catch (e: any) {
        setError(e?.message || "Error cargando bajo mínimo.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [open]);

  const total = useMemo(() => rows.length, [rows]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90]">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className={cn(
            "w-full max-w-5xl rounded-3xl overflow-hidden",
            "border border-black/10 bg-white/75 backdrop-blur-2xl shadow-2xl"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Bajo stock mínimo"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
            <div className="min-w-0">
              <div className="text-sm text-slate-500">Stock</div>
              <div className="mt-0.5 text-lg font-semibold text-slate-900">
                Bajo stock mínimo
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Productos por debajo del mínimo configurado • Resultados:{" "}
                <b>{total}</b>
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
                      <th className="px-4 py-3 border-b border-black/5">
                        Producto
                      </th>
                      <th className="px-4 py-3 border-b border-black/5">
                        Marca
                      </th>
                      <th className="px-4 py-3 border-b border-black/5 text-right">
                        Stock
                      </th>
                      <th className="px-4 py-3 border-b border-black/5 text-right">
                        Mínimo
                      </th>
                      <th className="px-4 py-3 border-b border-black/5 text-right">
                        Faltan
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const stock = n(r.stock);
                      const min = n(r.min_stock);
                      const faltan = Math.max(0, min - stock);

                      return (
                        <tr
                          key={r.product_id}
                          className="text-slate-800 hover:bg-white/70 transition"
                        >
                          <td className="px-4 py-3 border-b border-black/5">
                            {r.sku ?? "-"}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5 font-medium">
                            {r.name}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5">
                            {r.brand ?? "-"}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5 text-right font-semibold">
                            {stock}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5 text-right">
                            {min}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5 text-right font-semibold">
                            {faltan}
                          </td>
                        </tr>
                      );
                    })}

                    {rows.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-10 text-center text-slate-500"
                        >
                          No hay productos por debajo del mínimo.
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
    </div>
  );
}
