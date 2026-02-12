import React, { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { getExpiringBatches } from "../api/api";
import type { ExpiringBatch } from "../api/api";

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

type Props = {
  open: boolean;
  onClose: () => void;
};

function parseDate(dateStr: string) {
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? null : d;
}

function fmtDate(dateStr: string | null) {
  if (!dateStr) return "-";
  const d = parseDate(dateStr);
  if (!d) return "-";
  return d.toLocaleDateString("es-AR");
}

function daysUntil(dateStr: string | null) {
  if (!dateStr) return null;
  const d = parseDate(dateStr);
  if (!d) return null;
  const today = new Date();
  const diff = Math.floor((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

function StatusPill({ days }: { days: number | null }) {
  if (days === null) {
    return (
      <span className="inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold bg-slate-50 text-slate-600 border-slate-200">
        SIN FECHA
      </span>
    );
  }

  const status =
    days < 0 ? "VENCIDO" : days <= 30 ? "POR VENCER" : "OK";

  const cls =
    status === "OK"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "POR VENCER"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-red-50 text-red-700 border-red-200";

  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold", cls)}>
      {status}
    </span>
  );
}

export default function ExpiringModal({ open, onClose }: Props) {
  const [days, setDays] = useState<30 | 60 | 90>(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [rows, setRows] = useState<ExpiringBatch[]>([]);

  useEffect(() => {
    if (!open) return;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getExpiringBatches(days);
        setRows(data);
      } catch (e: any) {
        setError(e?.message || "Error cargando vencimientos.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [open, days]);

  const grouped = useMemo(() => {
    // Orden por fecha de vencimiento ascendente
    const copy = [...rows];
    copy.sort((a, b) => {
      const da = parseDate(a.expires_at ?? "")?.getTime() ?? Infinity;
      const db = parseDate(b.expires_at ?? "")?.getTime() ?? Infinity;
      return da - db;
    });
    return copy;
  }, [rows]);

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
          aria-label="Artículos por vencer"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
            <div className="min-w-0">
              <div className="text-sm text-slate-500">Stock</div>
              <div className="mt-0.5 text-lg font-semibold text-slate-900">
                Artículos por Vencer
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Lotes con vencimiento dentro de <b>{days}</b> días.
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
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Rango:</span>
              <div className="inline-flex rounded-xl border border-black/10 bg-white/60 p-1">
                {[30, 60, 90].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDays(d as 30 | 60 | 90)}
                    className={cn(
                      "px-3 py-1.5 text-xs rounded-lg transition",
                      days === d
                        ? "bg-slate-900 text-white"
                        : "text-slate-700 hover:bg-white"
                    )}
                  >
                    {d} días
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-slate-500">
              Resultados: <b>{grouped.length}</b>
            </div>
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
                      <th className="px-4 py-3 border-b border-black/5">Producto</th>
                      <th className="px-4 py-3 border-b border-black/5">Lote</th>
                      <th className="px-4 py-3 border-b border-black/5">Vence</th>
                      <th className="px-4 py-3 border-b border-black/5 text-right">Días</th>
                      <th className="px-4 py-3 border-b border-black/5 text-right">Cantidad</th>
                      <th className="px-4 py-3 border-b border-black/5">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grouped.map((b) => {
                      const d = daysUntil(b.expires_at);
                      return (
                        <tr key={b.id} className="text-slate-800 hover:bg-white/70 transition">
                          <td className="px-4 py-3 border-b border-black/5 font-medium">
                            {b.product_name}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5">
                            {b.batch_code ?? "-"}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5">
                            {fmtDate(b.expires_at)}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5 text-right">
                            {d === null ? "-" : d}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5 text-right font-semibold">
                            {Number(b.qty_received)}
                          </td>
                          <td className="px-4 py-3 border-b border-black/5">
                            <StatusPill days={d} />
                          </td>
                        </tr>
                      );
                    })}

                    {grouped.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                          No hay artículos por vencer en este rango.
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
