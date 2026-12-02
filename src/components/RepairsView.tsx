"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Wrench, Clock, CheckCircle2, PackageCheck, XCircle, Loader2, Smartphone, Droplet, Lock, PowerOff, LayoutGrid, List, Printer } from "lucide-react";
import { NewRepairModal } from "@/components/NewRepairModal";
import { updateRepairStatusAction } from "@/actions/repairs";
import { RepairStatus } from "@prisma/client";

type Repair = {
  id: number;
  ticketNumber: string;
  status: RepairStatus;
  customerName: string;
  customerPhone: string | null;
  deviceBrand: string;
  deviceModel: string;
  devicePassword: string | null;
  isPoweredOn: boolean;
  isWet: boolean;
  estimatedCost: number | null;
  finalCost: number | null;
  problemDescription: string | null;
  createdAt: Date;
  branch: { id: number; name: string };
  technician: { id: number; name: string | null } | null;
};

type Technician = { id: number; name: string | null; role: string };

type Props = {
  repairs: Repair[];
  technicians: Technician[];
  branchId: number;
};

const STATUS_CONFIG: Record<RepairStatus, { label: string; color: string; icon: React.ElementType }> = {
  PENDING:       { label: "Pendiente",   color: "blue",    icon: Clock },
  IN_PROGRESS:   { label: "En proceso",  color: "amber",   icon: Wrench },
  WAITING_PARTS: { label: "En proceso",  color: "amber",   icon: Wrench },
  READY:         { label: "Listo",       color: "emerald", icon: CheckCircle2 },
  DELIVERED:     { label: "Entregado",   color: "zinc",    icon: PackageCheck },
  CANCELLED:     { label: "Cancelado",   color: "red",     icon: XCircle },
};

const SELECTABLE_STATUSES: RepairStatus[] = ["PENDING", "IN_PROGRESS", "READY", "DELIVERED", "CANCELLED"];

const KANBAN_COLS: RepairStatus[] = ["PENDING", "IN_PROGRESS", "READY"];

const colorClass: Record<string, string> = {
  blue:    "text-blue-400 bg-blue-500/10 border-blue-500/20",
  amber:   "text-amber-400 bg-amber-500/10 border-amber-500/20",
  emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  zinc:    "text-zinc-400 bg-zinc-500/10 border-zinc-500/20",
  red:     "text-red-400 bg-red-500/10 border-red-500/20",
};

function StatusBadge({ status }: { status: RepairStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${colorClass[cfg.color]}`}>
      <cfg.icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

function StatusChanger({ repairId, current }: { repairId: number; current: RepairStatus }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [val, setVal] = useState<RepairStatus>(current === "WAITING_PARTS" ? "IN_PROGRESS" : current);

  function handleChange(next: RepairStatus) {
    setVal(next);
    startTransition(async () => {
      await updateRepairStatusAction(repairId, next);
      router.refresh();
    });
  }

  return (
    <div className="relative flex-1">
      {isPending && <Loader2 className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 animate-spin text-primary" />}
      <select
        value={val}
        onChange={(e) => handleChange(e.target.value as RepairStatus)}
        disabled={isPending}
        className="w-full text-xs px-2 py-1.5 pr-6 bg-background border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
      >
        {SELECTABLE_STATUSES.map((s) => (
          <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
        ))}
      </select>
    </div>
  );
}

export function RepairsView({ repairs, technicians, branchId }: Props) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [showModal, setShowModal] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return repairs;
    return repairs.filter((r) =>
      r.customerName.toLowerCase().includes(q) ||
      r.deviceBrand.toLowerCase().includes(q) ||
      r.deviceModel.toLowerCase().includes(q) ||
      r.ticketNumber.toLowerCase().includes(q)
    );
  }, [repairs, search]);

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold">Reparaciones</h1>
        <div className="flex items-center gap-2">
          {/* Vista toggle */}
          <div className="flex bg-card border border-border rounded-xl p-1 text-xs font-semibold">
            <button onClick={() => setView("kanban")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${view === "kanban" ? "bg-primary text-white" : "text-foreground/50 hover:text-foreground"}`}>
              <LayoutGrid className="w-3.5 h-3.5" /> Tablero
            </button>
            <button onClick={() => setView("table")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${view === "table" ? "bg-primary text-white" : "text-foreground/50 hover:text-foreground"}`}>
              <List className="w-3.5 h-3.5" /> Lista
            </button>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors">
            <Plus className="w-4 h-4" /> Nueva Reparación
          </button>
        </div>
      </div>

      {/* Buscador */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por cliente, dispositivo o ticket..." className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
      </div>

      {/* VISTA KANBAN */}
      {view === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 overflow-x-auto">
          {KANBAN_COLS.map((col) => {
            const colRepairs = filtered.filter((r) =>
              col === "IN_PROGRESS" ? r.status === "IN_PROGRESS" || r.status === "WAITING_PARTS" : r.status === col
            );
            const cfg = STATUS_CONFIG[col];
            return (
              <div key={col} className="bg-card border border-border rounded-2xl p-3 flex flex-col min-h-[400px]">
                <div className={`flex items-center gap-2 pb-3 border-b border-border mb-3`}>
                  <cfg.icon className={`w-4 h-4 ${colorClass[cfg.color].split(" ")[0]}`} />
                  <span className="text-xs font-bold uppercase tracking-wider">{cfg.label}</span>
                  <span className="ml-auto text-xs font-black bg-background border border-border px-1.5 py-0.5 rounded-full">{colRepairs.length}</span>
                </div>
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {colRepairs.length === 0 ? (
                    <div className="flex items-center justify-center h-24 border border-dashed border-border rounded-xl text-foreground/30 text-xs">Sin equipos</div>
                  ) : (
                    colRepairs.map((r) => (
                      <div key={r.id} className="bg-background border border-border rounded-xl p-3 space-y-2 hover:border-primary/40 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-xs text-primary">{r.ticketNumber}</span>
                          <span className="text-[10px] text-foreground/40">{new Date(r.createdAt).toLocaleDateString("es-MX")}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-sm flex items-center gap-1.5">
                            <Smartphone className="w-3.5 h-3.5 text-primary shrink-0" />
                            {r.deviceBrand} {r.deviceModel}
                          </p>
                          <p className="text-xs text-foreground/50 mt-0.5">{r.customerName}</p>
                        </div>
                        <div className="flex gap-1 flex-wrap">
                          {r.isWet && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md border bg-blue-500/10 text-blue-400 border-blue-500/20 flex items-center gap-0.5"><Droplet className="w-2.5 h-2.5" />Mojado</span>}
                          {r.devicePassword && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md border bg-amber-500/10 text-amber-400 border-amber-500/20 flex items-center gap-0.5"><Lock className="w-2.5 h-2.5" />Clave</span>}
                          {!r.isPoweredOn && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md border bg-red-500/10 text-red-400 border-red-500/20 flex items-center gap-0.5"><PowerOff className="w-2.5 h-2.5" />No enciende</span>}
                        </div>
                        {r.estimatedCost && (
                          <p className="text-xs text-foreground/50">Est: <span className="font-bold text-foreground">${r.estimatedCost.toFixed(2)}</span></p>
                        )}
                        <div className="flex items-center gap-2">
                          <StatusChanger repairId={r.id} current={r.status} />
                          <a
                            href={`/reparaciones/${r.id}/print`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Imprimir Nota de Servicio"
                            className="inline-flex items-center justify-center p-1.5 rounded-lg border border-border bg-card hover:bg-primary/10 hover:text-primary hover:border-primary/40 transition-colors shrink-0"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VISTA TABLA */}
      {view === "table" && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-foreground/40">
                <tr>
                  <th className="p-4 text-left">Ticket</th>
                  <th className="p-4 text-left">Cliente</th>
                  <th className="p-4 text-left">Dispositivo</th>
                  <th className="p-4 text-left">Técnico</th>
                  <th className="p-4 text-left">Estado</th>
                  <th className="p-4 text-left">Costo</th>
                  <th className="p-4 text-left">Fecha</th>
                  <th className="p-4 text-right">Nota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-12 text-center text-foreground/30 text-sm">
                      <Wrench className="w-8 h-8 mx-auto mb-2 text-border" />
                      No se encontraron reparaciones
                    </td>
                  </tr>
                )}
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-primary/[0.02] transition-colors">
                    <td className="p-4 font-mono font-bold text-primary text-xs">{r.ticketNumber}</td>
                    <td className="p-4">
                      <p className="font-medium">{r.customerName}</p>
                      {r.customerPhone && <p className="text-xs text-foreground/40">{r.customerPhone}</p>}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold">{r.deviceBrand} {r.deviceModel}</p>
                      <div className="flex gap-1 mt-1">
                        {r.isWet && <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-blue-500/10 text-blue-400">Mojado</span>}
                        {!r.isPoweredOn && <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-red-500/10 text-red-400">Apagado</span>}
                      </div>
                    </td>
                    <td className="p-4 text-sm text-foreground/60">{r.technician?.name ?? "—"}</td>
                    <td className="p-4"><StatusBadge status={r.status} /></td>
                    <td className="p-4 text-sm">{r.estimatedCost ? `$${r.estimatedCost.toFixed(2)}` : "—"}</td>
                    <td className="p-4 text-xs text-foreground/40">{new Date(r.createdAt).toLocaleDateString("es-MX")}</td>
                    <td className="p-4 text-right">
                      <a
                        href={`/reparaciones/${r.id}/print`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Imprimir Nota de Servicio"
                        className="inline-flex items-center justify-center bg-white border border-border hover:bg-neutral-100 text-neutral-800 p-2 rounded-lg transition-colors shadow-sm"
                      >
                        <Printer className="w-4 h-4" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <NewRepairModal technicians={technicians} branchId={branchId} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}

