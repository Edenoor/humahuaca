// src/modals/purchases/PurchasesModal.tsx
import React, { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { createBatch, getProducts, getSuppliers } from "../api/api";
import type { Product, Supplier } from "../api/api";

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void; // opcional (ej: refrescar inventario al cerrar)
};

const inputClass =
  "w-full rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-sky-400/50 focus:ring-2 focus:ring-sky-300/30";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-medium text-slate-600">{label}</div>
      {children}
    </label>
  );
}

export default function PurchasesModal({ open, onClose, onCreated }: Props) {
  const [loadingLists, setLoadingLists] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  // Form state
  const [productId, setProductId] = useState<string>("");
  const [supplierId, setSupplierId] = useState<string>("");
  const [batchCode, setBatchCode] = useState<string>("");
  const [expiresAt, setExpiresAt] = useState<string>(""); // YYYY-MM-DD
  const [unitCost, setUnitCost] = useState<string>("");
  const [qty, setQty] = useState<string>("");

  const productsSorted = useMemo(
    () => [...products].sort((a, b) => a.name.localeCompare(b.name)),
    [products]
  );

  const suppliersSorted = useMemo(
    () => [...suppliers].sort((a, b) => a.name.localeCompare(b.name)),
    [suppliers]
  );

  useEffect(() => {
    if (!open) return;

    async function loadLists() {
      setLoadingLists(true);
      setError(null);
      try {
        const [p, s] = await Promise.all([getProducts(), getSuppliers()]);
        setProducts(p);
        setSuppliers(s);
      } catch (e: any) {
        setError(e?.message || "Error cargando productos/proveedores.");
      } finally {
        setLoadingLists(false);
      }
    }

    loadLists();
  }, [open]);

  if (!open) return null;

  function safeClose() {
    if (!saving) onClose();
  }

  function resetForm() {
    setProductId("");
    setSupplierId("");
    setBatchCode("");
    setExpiresAt("");
    setUnitCost("");
    setQty("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const pid = Number(productId);
    if (!Number.isFinite(pid) || pid <= 0) {
      setError("Seleccioná un producto.");
      return;
    }

    const q = Number(qty);
    if (!Number.isFinite(q) || q <= 0) {
      setError("Cantidad inválida (debe ser > 0).");
      return;
    }

    const cost =
      unitCost.trim().length > 0 ? Number(unitCost.trim()) : undefined;
    if (unitCost.trim() && (!Number.isFinite(cost!) || cost! < 0)) {
      setError("Costo inválido.");
      return;
    }

    const sid =
      supplierId.trim().length > 0 ? Number(supplierId.trim()) : null;
    if (supplierId.trim() && (!Number.isFinite(sid!) || sid! <= 0)) {
      setError("Proveedor inválido.");
      return;
    }

    setSaving(true);
    try {
      await createBatch({
        product_id: pid,
        supplier_id: sid,
        batch_code: batchCode.trim() || null,
        expires_at: expiresAt || null,
        unit_cost: cost,
        qty_received: q,
        notes: null,
      });

      resetForm();
      onCreated?.();
      onClose();
    } catch (e: any) {
      setError(e?.message || "Error ingresando la compra.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[90]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={safeClose}
      />

      {/* Modal */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className={cn(
            "w-full max-w-2xl rounded-3xl overflow-hidden",
            "border border-black/10 bg-white/75 backdrop-blur-2xl shadow-2xl"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Compras / Ingreso de mercadería"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
            <div className="min-w-0">
              <div className="text-sm text-slate-500">Stock</div>
              <div className="mt-0.5 text-lg font-semibold text-slate-900">
                Compras / Ingreso de mercadería
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Cargá un lote con vencimiento, costo y cantidad.
              </div>
            </div>

            <button
              onClick={safeClose}
              className="rounded-xl border border-black/5 bg-white/70 p-2 text-slate-600 hover:text-slate-900 hover:bg-white transition"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="px-6 py-5">
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {loadingLists ? (
              <div className="text-sm text-slate-600">
                Cargando productos y proveedores…
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Producto *">
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Seleccionar…</option>
                    {productsSorted.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.sku ? `(${p.sku})` : ""}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Proveedor (opcional)">
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Sin proveedor…</option>
                    {suppliersSorted.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Código de lote">
                  <input
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value)}
                    className={inputClass}
                    placeholder="Ej: L-ENE-2026"
                  />
                </Field>

                <Field label="Vencimiento">
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Costo unitario">
                  <input
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    className={inputClass}
                    placeholder="Ej: 450"
                    inputMode="decimal"
                  />
                </Field>

                <Field label="Cantidad ingresada *">
                  <input
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className={inputClass}
                    placeholder="Ej: 24"
                    inputMode="numeric"
                  />
                </Field>
              </div>
            )}

            {/* Footer */}
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={safeClose}
                className="rounded-xl border border-black/10 bg-white/70 px-4 py-2 text-sm text-slate-700 hover:bg-white transition disabled:opacity-60"
                disabled={saving}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className={cn(
                  "rounded-xl px-4 py-2 text-sm font-semibold",
                  "bg-slate-900 text-white hover:bg-slate-800 transition",
                  (saving || loadingLists) && "opacity-70 cursor-not-allowed"
                )}
                disabled={saving || loadingLists}
              >
                {saving ? "Guardando..." : "Ingresar compra"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
