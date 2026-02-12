import React, { useState } from "react";
import { X } from "lucide-react";
import { createProduct } from "../api/api";

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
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

export default function CreateProductModal({
  open,
  onClose,
  onCreated,
}: Props) {
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [sizeMl, setSizeMl] = useState<string>("");
  const [unit, setUnit] = useState("unit");
  const [returnable, setReturnable] = useState(false);
  const [cost, setCost] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [minStock, setMinStock] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("El nombre del producto es obligatorio.");
      return;
    }

    const parsedSize = sizeMl.trim() ? Number(sizeMl) : null;
    if (sizeMl.trim() && (!Number.isFinite(parsedSize) || parsedSize! <= 0)) {
      setError("El tamaño debe ser un número válido.");
      return;
    }

    const parsedCost = cost.trim() ? Number(cost) : 0;
    if (cost.trim() && (!Number.isFinite(parsedCost) || parsedCost < 0)) {
      setError("Costo inválido.");
      return;
    }

    const parsedPrice = price.trim() ? Number(price) : 0;
    if (price.trim() && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
      setError("Precio inválido.");
      return;
    }

    const parsedMinStock = minStock.trim() ? Number(minStock) : 0;
    if (
      minStock.trim() &&
      (!Number.isFinite(parsedMinStock) || parsedMinStock < 0)
    ) {
      setError("Stock mínimo inválido.");
      return;
    }

    setLoading(true);
    try {
      await createProduct({
        sku: sku.trim() || null,
        name: name.trim(),
        brand: brand.trim() || null,
        size_ml: parsedSize,
        unit,
        returnable,
        cost: parsedCost,
        price: parsedPrice,
        min_stock: parsedMinStock,
        active: true,
      });

      // reset
      setSku("");
      setName("");
      setBrand("");
      setSizeMl("");
      setUnit("unit");
      setReturnable(false);
      setCost("");
      setPrice("");
      setMinStock("");

      onCreated?.();
      onClose();
    } catch (err: any) {
      setError(err?.message || "Error al crear producto.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[80]">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={() => {
          if (!loading) onClose();
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className={cn(
            "w-full max-w-2xl rounded-3xl overflow-hidden",
            "border border-black/10 bg-white/75 backdrop-blur-2xl shadow-2xl"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Alta de Artículos"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
            <div>
              <div className="text-sm text-slate-500">Altas</div>
              <div className="mt-0.5 text-lg font-semibold text-slate-900">
                Alta de Artículos
              </div>
            </div>
            <button
              onClick={() => {
                if (!loading) onClose();
              }}
              className="rounded-xl border border-black/5 bg-white/70 p-2 text-slate-600 hover:text-slate-900 hover:bg-white transition"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-5">
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="SKU">
                <input
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: COCA-500"
                />
              </Field>

              <Field label="Producto *">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: Coca-Cola 500ml"
                  autoFocus
                />
              </Field>

              <Field label="Marca">
                <input
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: Coca-Cola"
                />
              </Field>

              <Field label="Tamaño (ml)">
                <input
                  value={sizeMl}
                  onChange={(e) => setSizeMl(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: 500"
                />
              </Field>

              <Field label="Unidad">
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className={inputClass}
                >
                  <option value="unit">Unidad</option>
                  <option value="pack">Pack</option>
                  <option value="box">Cajón</option>
                </select>
              </Field>

              <Field label="Retornable">
                <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white/70 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={returnable}
                    onChange={(e) => setReturnable(e.target.checked)}
                  />
                  <span className="text-sm text-slate-700">Sí</span>
                </div>
              </Field>

              <Field label="Costo">
                <input
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: 450"
                />
              </Field>

              <Field label="Precio">
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: 900"
                />
              </Field>

              <Field label="Stock mínimo">
                <input
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: 10"
                />
              </Field>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  if (!loading) onClose();
                }}
                className="rounded-xl border border-black/10 bg-white/70 px-4 py-2 text-sm text-slate-700 hover:bg-white transition disabled:opacity-60"
                disabled={loading}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className={cn(
                  "rounded-xl px-4 py-2 text-sm font-semibold",
                  "bg-slate-900 text-white hover:bg-slate-800 transition",
                  loading && "opacity-70 cursor-not-allowed"
                )}
                disabled={loading}
              >
                {loading ? "Guardando..." : "Crear producto"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
