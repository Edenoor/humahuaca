
// export default function Dashboard() {
//   return (
//     <div className="min-h-screen bg-red-600 p-10">
//       <div className="rounded-3xl bg-white p-8 text-black">
//         <h1 className="text-4xl font-bold">Tailwind TEST</h1>
//         <p className="mt-3 text-lg">Si esto se ve rojo + card blanca redondeada, Tailwind funciona.</p>
//       </div>
//     </div>
//   );
// }

import React, { useMemo, useState } from "react";
import CreateProviderModal from "../modals/CreateProviderModal";
import CreateProductModal from "../modals/CreateProductModal";
import CreateVendorModal from "../modals/CreateVendorModal";
import InventoryModal from "../modals/InventoryModal";
import PurchasesModal from "../modals/PurchasesModal";
import ExpiringModal from "../modals/ExpiringModal";
import BelowMinModal from "../modals/BelowMinModal";



import {
  LayoutGrid,
  Users,
  Building2,
  Package,
  Wallet,
  Coins,
  ListChecks,
  BarChart3,
  Settings,
  FileText,
  UserPlus,
  Boxes,
  ShoppingCart,
  RefreshCcw,
  ClipboardList,
  Truck,
  Receipt,
  BookOpen,
  Ticket,
  BadgeDollarSign,
  LogOut,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type NavItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
};

type Module = {
  id: string;
  title: string;
  subtitle: string;
  nav: string; // category id
  icon: React.ReactNode;
  tone?: "cyan" | "violet" | "emerald" | "amber";
};

/**
 * Tono etéreo / perlado:
 * - tonos más suaves
 * - hover más premium (no neón gamer)
 */
const tones = {
  cyan: "from-sky-300/25 to-transparent",
  violet: "from-indigo-300/25 to-transparent",
  emerald: "from-emerald-300/25 to-transparent",
  amber: "from-amber-200/25 to-transparent",
};

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

function FuturisticTruck() {
  // Camioncito minimal con botellas + animación suave (CSS)
  return (
    <div className="relative w-full max-w-[520px]">
      {/* Glow etéreo */}
      <div className="absolute -inset-6 rounded-3xl bg-gradient-to-r from-sky-200/55 via-indigo-200/45 to-emerald-200/45 blur-2xl" />

      {/* Card perlada */}
      <div className="relative rounded-3xl border border-black/5 bg-white/75 p-5 backdrop-blur-2xl overflow-hidden">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-500">Estado</div>
            <div className="mt-1 inline-flex items-center gap-2 rounded-full border border-black/5 bg-white/70 px-3 py-1 text-xs text-slate-700">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-500" />
              </span>
              En ruta • sincronización OK
            </div>
          </div>
          <div className="text-xs text-slate-400">v0.1 demo</div>
        </div>

        <div className="mt-5 relative">
          <svg
            viewBox="0 0 900 320"
            className="w-full h-auto"
            aria-label="Camión minimal con botellas"
          >
            <defs>
              {/* Gradientes suavizados (más “perla”, menos neón) */}
              <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="rgba(56,189,248,0.22)" />
                <stop offset="1" stopColor="rgba(99,102,241,0.14)" />
              </linearGradient>
              <linearGradient id="g2" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgba(16,185,129,0.22)" />
                <stop offset="1" stopColor="rgba(56,189,248,0.10)" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Road line (clara) */}
            <path
              d="M40 270 C200 250, 400 285, 860 255"
              stroke="rgba(0,0,0,0.06)"
              strokeWidth="8"
              fill="none"
            />

            {/* Truck group */}
            <g className="truck-float" filter="url(#glow)">
              {/* Cargo box */}
              <rect
                x="240"
                y="120"
                width="420"
                height="120"
                rx="18"
                fill="url(#g1)"
                stroke="rgba(0,0,0,0.08)"
              />

              {/* Bottles */}
              <g opacity="0.98">
                {Array.from({ length: 7 }).map((_, i) => {
                  const x = 280 + i * 48;
                  return (
                    <g key={i}>
                      <rect
                        x={x}
                        y="150"
                        width="22"
                        height="70"
                        rx="8"
                        fill="rgba(255,255,255,0.65)"
                        stroke="rgba(0,0,0,0.08)"
                      />
                      <rect
                        x={x + 5}
                        y="140"
                        width="12"
                        height="14"
                        rx="6"
                        fill="rgba(56,189,248,0.25)"
                      />
                    </g>
                  );
                })}
              </g>

              {/* Cabin */}
              <path
                d="M660 170
                   C690 140, 730 140, 760 165
                   L800 190
                   C820 202, 820 230, 800 240
                   L660 240 Z"
                fill="url(#g2)"
                stroke="rgba(0,0,0,0.08)"
              />

              {/* Window */}
              <path
                d="M705 166 C725 150, 748 152, 765 168 L780 184 L720 184 Z"
                fill="rgba(255,255,255,0.60)"
                stroke="rgba(0,0,0,0.08)"
              />

              {/* Wheels */}
              <g>
                <circle
                  cx="320"
                  cy="255"
                  r="32"
                  fill="rgba(0,0,0,0.22)"
                  stroke="rgba(0,0,0,0.10)"
                />
                <circle cx="320" cy="255" r="12" fill="rgba(255,255,255,0.6)" />
                <circle
                  cx="720"
                  cy="255"
                  r="32"
                  fill="rgba(0,0,0,0.22)"
                  stroke="rgba(0,0,0,0.10)"
                />
                <circle cx="720" cy="255" r="12" fill="rgba(255,255,255,0.6)" />
              </g>

              {/* Accent line (sutil) */}
              <path
                d="M260 210 L640 210"
                stroke="rgba(56,189,248,0.35)"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          </svg>

          {/* Small HUD chips */}
          <div className="absolute left-5 bottom-4 flex gap-2">
            <span className="rounded-full border border-black/5 bg-white/70 px-3 py-1 text-[11px] text-slate-600">
              Picking
            </span>
            <span className="rounded-full border border-black/5 bg-white/70 px-3 py-1 text-[11px] text-slate-600">
              Stock
            </span>
            <span className="rounded-full border border-black/5 bg-white/70 px-3 py-1 text-[11px] text-slate-600">
              Rendición
            </span>
          </div>
        </div>

        <style>{`
          .truck-float {
            transform-origin: 50% 50%;
            animation: floaty 3.8s ease-in-out infinite;
          }
          @keyframes floaty {
            0% { transform: translateY(0px) translateX(0px); }
            50% { transform: translateY(-6px) translateX(6px); }
            100% { transform: translateY(0px) translateX(0px); }
          }
        `}</style>
      </div>
    </div>
  );
}

function ModuleCard({
  title,
  subtitle,
  icon,
  tone = "cyan",
  onClick,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  tone?: Module["tone"];
  onClick?: () => void;
}) {
return (
  <button
    onClick={onClick}
    className={cn(
      // anguloso, bordes finos
      "group relative w-full text-left rounded-xl",
      "border border-black/5 bg-white/75 backdrop-blur-2xl",
      "p-5 transition-all duration-300",
      "hover:bg-white hover:border-black/10 hover:-translate-y-[2px]",
      "focus:outline-none focus:ring-2 focus:ring-sky-400/30"
    )}
  >
      <div
        className={cn(
          "absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity",
          "bg-gradient-to-br",
          tones[tone]
        )}
      />
      <div className="relative flex items-start gap-4">
        <div className="mt-0.5 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-black/5 bg-white/70 text-slate-700">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-[15px] font-semibold text-slate-900 truncate">
            {title}
          </div>
          <div className="mt-1 text-xs text-slate-500 line-clamp-2">
            {subtitle}
          </div>
        </div>
      </div>
    </button>
  );
}

export default function Dashboard() {
  const navItems: NavItem[] = useMemo(
    () => [
      { id: "altas", label: "Altas", icon: <LayoutGrid size={18} /> },
      { id: "clientes", label: "Clientes", icon: <Users size={18} /> },
      {
        id: "proveedores",
        label: "Proveedores",
        icon: <Building2 size={18} />,
      },
      { id: "stock", label: "Stock", icon: <Package size={18} /> },
      { id: "caja", label: "Caja", icon: <Wallet size={18} /> },
      { id: "fondos", label: "Fondos", icon: <Coins size={18} /> },
      { id: "listados", label: "Listados", icon: <ListChecks size={18} /> },
      {
        id: "estadisticas",
        label: "Estadísticas",
        icon: <BarChart3 size={18} />,
      },
      { id: "config", label: "Configuración", icon: <Settings size={18} /> },
    ],
    []
  );

  // Cards del sistema (las que se ven en tu screenshot)
  const modules: Module[] = useMemo(
    () => [
      // fila principal (equivalente a botones del dashboard viejo)
      {
        id: "facturacion",
        title: "Facturación",
        subtitle: "Emisión de comprobantes, listas, control de stock",
        nav: "clientes",
        icon: <FileText size={20} />,
        tone: "cyan",
      },
      {
        id: "alta_cliente",
        title: "Alta Cliente",
        subtitle: "Crear y administrar clientes, condiciones y listas",
        nav: "altas",
        icon: <UserPlus size={20} />,
        tone: "violet",
      },
      {
        id: "alta_articulos",
        title: "Alta de Artículos",
        subtitle: "Productos, retornables, vencimientos y logística",
        nav: "altas",
        icon: <Boxes size={20} />,
        tone: "emerald",
      },
      {
        id: "consultar_cambios_precios",
        title: "Cambios de Precios",
        subtitle: "Consultar variaciones y ajustes de listas",
        nav: "listados",
        icon: <RefreshCcw size={20} />,
        tone: "cyan",
      },
      {
        id: "pedidos_web",
        title: "Pedidos Web",
        subtitle: "Ingreso y revisión de pedidos online",
        nav: "clientes",
        icon: <ClipboardList size={20} />,
        tone: "violet",
      },
      {
        id: "armar_reparto",
        title: "Armar Reparto",
        subtitle: "Rutas, vehículo, picking y hoja de carga",
        nav: "fondos",
        icon: <Truck size={20} />,
        tone: "emerald",
      },
      {
        id: "rendir_reparto",
        title: "Rendir Reparto",
        subtitle: "Medios de pago, devoluciones y cierre",
        nav: "caja",
        icon: <Receipt size={20} />,
        tone: "amber",
      },
      {
        id: "consulta_reparto",
        title: "Consulta Reparto",
        subtitle: "Seguimiento del reparto, estado y control",
        nav: "listados",
        icon: <BookOpen size={20} />,
        tone: "cyan",
      },
      {
        id: "inventario",
        title: "Inventario",
        subtitle: "Stock disponible, mínimos y movimientos",
        nav: "stock",
        icon: <Package size={20} />,
        tone: "emerald",
      },
      {
        id: "caja",
        title: "Caja",
        subtitle: "Ingresos/egresos, cierres y conciliación",
        nav: "caja",
        icon: <Wallet size={20} />,
        tone: "amber",
      },
      {
        id: "cta_cte_unica",
        title: "Cta Cte Única",
        subtitle: "Saldos, pagos, notas y cuenta corriente",
        nav: "clientes",
        icon: <BadgeDollarSign size={20} />,
        tone: "violet",
      },
      {
        id: "vales",
        title: "Vales",
        subtitle: "Gestión de vales, control y seguimiento",
        nav: "fondos",
        icon: <Ticket size={20} />,
        tone: "amber",
      },
      {
        id: "resumen_mensual",
        title: "Resumen Mensual",
        subtitle: "KPIs y corte gerencial (demo)",
        nav: "estadisticas",
        icon: <BarChart3 size={20} />,
        tone: "cyan",
      },
      {
        id: "compras",
        title: "Compras",
        subtitle: "Ingreso de compras, costos y vencimientos",
        nav: "stock",
        icon: <ShoppingCart size={20} />,
        tone: "emerald",
      },
      {
        id: "alta_proveedores",
        title: "Alta Proveedores",
        subtitle: "Gestión de proveedores y condiciones",
        nav: "altas",
        icon: <Building2 size={20} />,
        tone: "violet",
      },
      {
        id: "alta_vendedor",
        title: "Alta de Vendedor",
        subtitle: "Usuarios comerciales, cuotas y roles",
        nav: "altas",
        icon: <Users size={20} />,
        tone: "cyan",
      },
      {
        id: "consulta_ventas",
        title: "Consulta Ventas",
        subtitle: "Ventas por cliente, producto y período",
        nav: "estadisticas",
        icon: <BarChart3 size={20} />,
        tone: "cyan",
      },
      {
        id: "todas_las_cajas",
        title: "Todas las Cajas",
        subtitle: "Vista consolidada de movimientos",
        nav: "caja",
        icon: <Coins size={20} />,
        tone: "amber",
      },
      {
        id: "caja_fondos",
        title: "Caja Fondos",
        subtitle: "Fondos internos, transferencias y control",
        nav: "fondos",
        icon: <Coins size={20} />,
        tone: "emerald",
      },
      {
        id: "articulos_x_vencer",
        title: "Artículos por Vencer",
        subtitle: "Alertas y listado de vencimientos",
        nav: "stock",
        icon: <ListChecks size={20} />,
        tone: "amber",
      },
      {
  id: "bajo_minimo",
  title: "Bajo mínimo",
  subtitle: "Productos por debajo del stock mínimo",
  nav: "stock",
  icon: <ListChecks size={20} />,
  tone: "amber",
},

      {
        id: "salida",
        title: "Salida",
        subtitle: "Cerrar sesión / salir del sistema (demo)",
        nav: "config",
        icon: <LogOut size={20} />,
        tone: "violet",
      },
    ],
    []
  );

  const [activeNav, setActiveNav] = useState<string>("altas");
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");

type ActiveModal =
  | { type: "create_provider" }
  | { type: "create_product" }
  | { type: "create_vendor" }
  | { type: "inventory" }
    | { type: "purchases" }
    | { type: "expiring" }
    | { type: "below_min" }

  | null;

const [activeModal, setActiveModal] = useState<ActiveModal>(null);



  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return modules.filter((m) => {
      const matchesNav = activeNav ? m.nav === activeNav : true;
      const matchesQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q);
      return matchesNav && matchesQuery;
    });
  }, [modules, activeNav, query]);

  return (
    <div className="min-h-screen text-slate-900 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.95),rgba(245,247,250,0.92)),radial-gradient(circle_at_85%_20%,rgba(240,244,255,0.90),rgba(245,247,250,0.92)),radial-gradient(circle_at_50%_95%,rgba(236,254,255,0.65),transparent_45%)]">
      {/* Background etéreo: grid muy sutil */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,rgba(0,0,0,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.04)_1px,transparent_1px)] bg-[size:56px_56px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/60 to-white" />
      </div>

      <div className="relative flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={cn(
            "sticky top-0 h-screen shrink-0",
            "border-r border-black/5 bg-white/65 backdrop-blur-2xl",
            collapsed ? "w-[86px]" : "w-[280px]"
          )}
        >
          <div className="flex h-full flex-col">
            {/* Brand */}
            <div className="px-5 pt-5 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-200/70 via-indigo-200/55 to-emerald-200/55 border border-black/5 flex items-center justify-center">
                    <span className="text-sm font-semibold text-slate-800">
                      DH
                    </span>
                  </div>
                  {!collapsed && (
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        Distribuidora Humahuaca
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        Sistema de Gestión • Demo
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setCollapsed((v) => !v)}
                  className={cn(
                    "rounded-lg border border-black/5 bg-white/70 p-2 text-slate-600 hover:text-slate-900 hover:bg-white transition"
                  )}
                  aria-label="Colapsar menú"
                >
                  {collapsed ? (
                    <ChevronRight size={18} />
                  ) : (
                    <ChevronLeft size={18} />
                  )}
                </button>
              </div>

              {/* User card */}
              <div className="mt-4 rounded-xl border border-black/5 bg-white/70 p-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-white border border-black/5 flex items-center justify-center text-xs font-semibold text-slate-800">
                    N
                  </div>
                  {!collapsed && (
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        Nicolás
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        Rol: Administrador
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Search */}
              {!collapsed && (
                <div className="mt-4">
                  <div className="relative">
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Buscar módulo…"
                      className={cn(
                        "w-full rounded-xl border border-black/5 bg-white/70",
                        "pl-9 pr-3 py-2 text-sm text-slate-800 placeholder:text-slate-400",
                        "outline-none focus:border-sky-400/50 focus:ring-2 focus:ring-sky-300/30"
                      )}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Nav */}
            <nav className="px-3 pb-5 flex-1 overflow-auto">
              <div className="space-y-1">
                {navItems.map((item) => {
                  const active = item.id === activeNav;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveNav(item.id)}
                      className={cn(
                        "w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                        active
                          ? "bg-white border border-black/5 text-slate-900"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                      )}
                    >
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/5 bg-white/60 text-slate-700">
                        {item.icon}
                      </span>
                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Footer */}
            <div className="px-4 pb-5">
              <div className="rounded-xl border border-black/5 bg-white/65 p-3">
                {!collapsed ? (
                  <div className="text-xs text-slate-500">
                    Tip: Usá la búsqueda para ubicar módulos rápido.
                  </div>
                ) : (
                  <div className="h-6" />
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 px-8 py-8">
          {/* Top bar */}
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0">
              <div className="text-sm text-slate-500">
                Panel principal /{" "}
                {navItems.find((n) => n.id === activeNav)?.label}
              </div>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                Distribuidora Humahuaca
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-500">
                Maquetado moderno del sistema legacy: módulos, stock, logística,
                caja y reportes. Navegación lateral + tarjetas.
              </p>
            </div>

            <div className="hidden xl:block">
              <FuturisticTruck />
            </div>
          </div>

          {/* Cards grid */}
          <div className="mt-10">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">
                Módulos ({filtered.length})
              </div>
              <div className="text-xs text-slate-400">
                Demo visual • sin backend
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
{filtered.map((m) => (
  <ModuleCard
    key={m.id}
    title={m.title}
    subtitle={m.subtitle}
    icon={m.icon}
    tone={m.tone}
onClick={() => {
  if (m.id === "alta_proveedores") setActiveModal({ type: "create_provider" });
  if (m.id === "alta_articulos") setActiveModal({ type: "create_product" });
  if (m.id === "alta_vendedor") setActiveModal({ type: "create_vendor" });
    if (m.id === "inventario") setActiveModal({ type: "inventory" });
      if (m.id === "compras") setActiveModal({ type: "purchases" });
      if (m.id === "articulos_x_vencer") setActiveModal({ type: "expiring" });
  if (m.id === "bajo_minimo") setActiveModal({ type: "below_min" });
}}
  />
))}
            </div>
          </div>

          {/* Mobile truck */}
          <div className="mt-10 xl:hidden">
            <FuturisticTruck />
          </div>
          <CreateProviderModal
  open={activeModal?.type === "create_provider"}
  onClose={() => setActiveModal(null)}
/>
<CreateProductModal
  open={activeModal?.type === "create_product"}
  onClose={() => setActiveModal(null)}
/>

<CreateVendorModal
  open={activeModal?.type === "create_vendor"}
  onClose={() => setActiveModal(null)}
/>
<InventoryModal
  open={activeModal?.type === "inventory"}
  onClose={() => setActiveModal(null)}
/>
<PurchasesModal
  open={activeModal?.type === "purchases"}
  onClose={() => setActiveModal(null)}
/>
<ExpiringModal
  open={activeModal?.type === "expiring"}
  onClose={() => setActiveModal(null)}
/>
<BelowMinModal
  open={activeModal?.type === "below_min"}
  onClose={() => setActiveModal(null)}
/>

        </main>
      </div>
      
    </div>
  );
}
