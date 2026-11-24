"use client";

// ============================================================
// Componente de Cliente: Panel Principal (Dashboard)
// Responsable: Abraham Lopez Carpio
// ============================================================

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Wrench,
  ShoppingCart,
  Search,
  ChevronRight,
  TrendingUp,
  Clock,
  Eye,
  CheckCircle2,
} from "lucide-react";
import { DashboardMetricData, MovementItem } from "@/actions/reports";

interface DashboardClientProps {
  initialMetrics: DashboardMetricData;
  initialMovements: MovementItem[];
  userBranch: { usuario: string; sucursal: string };
}

export default function DashboardClient({
  initialMetrics,
  initialMovements,
  userBranch,
}: DashboardClientProps) {
  const [selectedTab, setSelectedTab] = useState<"Todos" | "Taller" | "Ventas">("Todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMovement, setSelectedMovement] = useState<MovementItem | null>(null);

  // Contadores para las pestañas
  const counts = useMemo(() => {
    const tallerCount = initialMovements.filter((m) => m.categoria === "Taller").length;
    const ventasCount = initialMovements.filter((m) => m.categoria === "Venta").length;
    return {
      todos: initialMovements.length,
      taller: tallerCount,
      ventas: ventasCount,
    };
  }, [initialMovements]);

  // Filtrado de movimientos por categoría y búsqueda
  const filteredMovements = useMemo(() => {
    return initialMovements.filter((item) => {
      // Filtro por pestaña
      if (selectedTab === "Taller" && item.categoria !== "Taller") return false;
      if (selectedTab === "Ventas" && item.categoria !== "Venta") return false;

      // Filtro por búsqueda
      if (searchTerm.trim() !== "") {
        const query = searchTerm.toLowerCase();
        const matchesFolio = item.folio.toLowerCase().includes(query);
        const matchesDetalle = item.detalle.toLowerCase().includes(query);
        const matchesCliente = item.cliente.toLowerCase().includes(query);
        return matchesFolio || matchesDetalle || matchesCliente;
      }

      return true;
    });
  }, [initialMovements, selectedTab, searchTerm]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Panel de Control</h1>
        <p className="text-sm text-foreground/60 mt-1">
          Bienvenido, <span className="font-semibold text-foreground">{userBranch.usuario}</span> • {userBranch.sucursal}
        </p>
      </div>

      {/* Grid de 3 Tarjetas Superiores (KPIs) - Se retiró B2B Mayoreo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Tarjeta 1: CORTE FINANCIERO DE HOY (Destacada Oscura) */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-slate-400 uppercase">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                Corte Financiero de Hoy
              </span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold tracking-tight pt-2 text-white">
              ${initialMetrics.corteFinanciero.totalHoy.toFixed(2)}{" "}
              <span className="text-xs font-medium text-slate-400 tracking-normal">MXN</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed pt-1">
              Flujo total acumulado (Ventas de mostrador + Anticipos recibidos)
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 flex items-center gap-4 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>Vitrina: ${initialMetrics.corteFinanciero.vitrina.toFixed(2)} ({initialMetrics.corteFinanciero.vitrinaPorcentaje}%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Anticipos: ${initialMetrics.corteFinanciero.anticipos.toFixed(2)} ({initialMetrics.corteFinanciero.anticiposPorcentaje}%)</span>
            </div>
          </div>
        </div>

        {/* Tarjeta 2: En Taller */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-amber-400/50 transition-all">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                En Taller
              </span>
              <Wrench className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-3xl font-extrabold text-foreground mt-3">
              {initialMetrics.enTaller}
            </div>
            <p className="text-xs text-foreground/60 mt-1">
              Equipos en Diagnóstico / Mesa
            </p>
          </div>
          <div className="pt-4 mt-2 border-t border-border/60">
            <Link
              href="/reparaciones"
              className="inline-flex items-center text-xs font-medium text-primary hover:text-primary-hover gap-1 transition-colors"
            >
              Ver taller
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Tarjeta 3: Terminados */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-blue-400/50 transition-all">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
                Terminados
              </span>
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-3xl font-extrabold text-foreground mt-3">
              {initialMetrics.terminados}
            </div>
            <p className="text-xs text-foreground/60 mt-1">
              Listos para Entrega y Cobro
            </p>
          </div>
          <div className="pt-4 mt-2 border-t border-border/60">
            <Link
              href="/reparaciones"
              className="inline-flex items-center text-xs font-medium text-primary hover:text-primary-hover gap-1 transition-colors"
            >
              Entregar equipo
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Sección Inferior: Historial de Movimientos */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-border">
          <div>
            <h2 className="text-lg font-bold text-foreground">Historial de Movimientos</h2>
            <p className="text-xs text-foreground/60 mt-0.5">
              Flujo reciente de folios de laboratorio y cobros de mostrador
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Pestañas de filtrado */}
            <div className="flex items-center bg-foreground/5 p-1 rounded-xl text-xs font-medium">
              <button
                onClick={() => setSelectedTab("Todos")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  selectedTab === "Todos"
                    ? "bg-card text-foreground shadow-sm font-semibold"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                Todos ({counts.todos})
              </button>
              <button
                onClick={() => setSelectedTab("Taller")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  selectedTab === "Taller"
                    ? "bg-card text-foreground shadow-sm font-semibold"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                Taller ({counts.taller})
              </button>
              <button
                onClick={() => setSelectedTab("Ventas")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  selectedTab === "Ventas"
                    ? "bg-card text-foreground shadow-sm font-semibold"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                Ventas ({counts.ventas})
              </button>
            </div>

            {/* Input de Búsqueda */}
            <div className="relative">
              <Search className="w-4 h-4 text-foreground/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar folio, cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-60 pl-9 pr-3 py-1.5 rounded-xl text-xs bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
              />
            </div>
          </div>
        </div>

        {/* Tabla de Movimientos */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-[11px] font-semibold text-foreground/50 uppercase tracking-wider">
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Detalle & Folio</th>
                <th className="py-3 px-4">Responsable / Cliente</th>
                <th className="py-3 px-4">Hora</th>
                <th className="py-3 px-4 text-right">Monto</th>
                <th className="py-3 px-4 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredMovements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-foreground/50 text-xs">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Clock className="w-8 h-8 text-foreground/20" />
                      <p className="font-semibold text-xs text-foreground/70">
                        No hay movimientos registrados hoy
                      </p>
                      <p className="text-[11px] text-foreground/40">
                        Los folios de laboratorio y cobros de mostrador aparecerán aquí conforme se registren.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredMovements.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-foreground/[0.02] transition-colors group text-xs"
                  >
                    {/* Categoría */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.categoria === "Taller" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/40">
                          <Wrench className="w-3 h-3 text-blue-500" />
                          Taller
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40">
                          <ShoppingCart className="w-3 h-3 text-emerald-500" />
                          Venta
                        </span>
                      )}
                    </td>

                    {/* Detalle & Folio */}
                    <td className="py-3.5 px-4 font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{item.folio}</span>
                        <span className="text-foreground/40">—</span>
                        <span className="text-foreground/80">{item.detalle}</span>
                      </div>
                    </td>

                    {/* Responsable / Cliente */}
                    <td className="py-3.5 px-4 text-foreground/70">
                      {item.cliente}
                    </td>

                    {/* Hora */}
                    <td className="py-3.5 px-4 text-foreground/60 whitespace-nowrap">
                      {item.hora}
                    </td>

                    {/* Monto */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="font-bold text-foreground">
                        ${item.monto.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-foreground/50 tracking-wider">
                        {item.tipoMonto}
                      </div>
                    </td>

                    {/* Acción */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => setSelectedMovement(item)}
                        className="p-1.5 rounded-lg hover:bg-foreground/5 text-foreground/60 hover:text-primary transition-colors"
                        title="Ver detalle"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalle de Movimiento */}
      {selectedMovement && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-foreground">{selectedMovement.folio}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                  {selectedMovement.categoria}
                </span>
              </div>
              <button
                onClick={() => setSelectedMovement(null)}
                className="text-foreground/40 hover:text-foreground text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-foreground/60">Dispositivo / Concepto:</span>
                <span className="font-medium text-foreground">{selectedMovement.detalle}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-foreground/60">Cliente / Responsable:</span>
                <span className="font-medium text-foreground">{selectedMovement.cliente}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-foreground/60">Hora registrada:</span>
                <span className="font-medium text-foreground">{selectedMovement.hora}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-foreground/60">Monto del movimiento:</span>
                <span className="font-bold text-emerald-600 text-sm">
                  ${selectedMovement.monto.toFixed(2)} ({selectedMovement.tipoMonto})
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedMovement(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary-hover transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
