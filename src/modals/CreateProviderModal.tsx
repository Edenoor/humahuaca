// src/modals/CreateProviderModal.tsx
import React, { useState } from "react";
import { X } from "lucide-react";
import { createSupplier } from "../api/api";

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

export default function CreateProviderModal({ open, onClose, onCreated }: Props) {
  const [name, setName] = useState("");
  const [cuit, setCuit] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("El nombre / razón social es obligatorio.");
      return;
    }

    setLoading(true);
    try {
      await createSupplier({
        name: name.trim(),
        cuit: cuit.trim() || null,
        phone: phone.trim() || null,
        email: email.trim() || null,
        address: address.trim() || null,
      });

      // reset para próxima apertura
      setName("");
      setCuit("");
      setPhone("");
      setEmail("");
      setAddress("");

      onCreated?.();
      onClose();
    } catch (err: any) {
      setError(err?.message || "Error al crear proveedor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[80]">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={() => {
          if (!loading) onClose();
        }}
      />

      {/* dialog */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className={cn(
            "w-full max-w-xl rounded-3xl overflow-hidden",
            "border border-black/10 bg-white/75 backdrop-blur-2xl shadow-2xl"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Alta Proveedor"
        >
          {/* header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
            <div>
              <div className="text-sm text-slate-500">Altas</div>
              <div className="mt-0.5 text-lg font-semibold text-slate-900">
                Alta Proveedor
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

          {/* body */}
          <form onSubmit={handleSubmit} className="px-6 py-5">
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Nombre / Razón Social *">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: Coca-Cola FEMSA"
                  autoFocus
                />
              </Field>

              <Field label="CUIT">
                <input
                  value={cuit}
                  onChange={(e) => setCuit(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: 30-xxxxxxxx-x"
                />
              </Field>

              <Field label="Teléfono">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: 11 1234-5678"
                />
              </Field>

              <Field label="Email">
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="Ej: compras@proveedor.com"
                />
              </Field>

              <div className="md:col-span-2">
                <Field label="Dirección">
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={inputClass}
                    placeholder="Ej: Av. Siempre Viva 123"
                  />
                </Field>
              </div>
            </div>

            {/* footer */}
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
                {loading ? "Guardando..." : "Crear proveedor"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
