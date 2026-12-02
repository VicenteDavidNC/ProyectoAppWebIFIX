"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X, User, Phone, Mail, Smartphone, Lock, Zap, Droplet, Cpu, Package, AlertCircle, CheckCircle, Loader2, Printer } from "lucide-react";
import { createRepairAction } from "@/actions/repairs";

type Technician = { id: number; name: string | null; role: string };

type Props = {
  technicians: Technician[];
  branchId: number;
  onClose: () => void;
};

export function NewRepairModal({ technicians, branchId, onClose }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; msg: string; repairId?: number } | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    data.set("branchId", String(branchId));

    startTransition(async () => {
      const res = await createRepairAction(data);
      if ("error" in res) {
        setResult({ ok: false, msg: res.error ?? "Error desconocido" });
      } else {
        setResult({
          ok: true,
          msg: `Reparación creada — Ticket: ${res.ticketNumber}`,
          repairId: res.repairId,
        });
        formRef.current?.reset();
        router.refresh();
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h2 className="font-bold text-lg">Nueva Reparación</h2>
            <p className="text-xs text-foreground/50">Registrar equipo para reparación</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-border/60 hover:bg-border flex items-center justify-center transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Cliente */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground/40 mb-3">Cliente</h3>
            <div className="space-y-3">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                <input name="customerName" required placeholder="Nombre completo" className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                  <input name="customerPhone" placeholder="Teléfono" className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                  <input name="customerEmail" type="email" placeholder="Email (opcional)" className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                </div>
              </div>
            </div>
          </section>

          {/* Dispositivo */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground/40 mb-3">Dispositivo</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                  <input name="deviceBrand" required placeholder="Marca (ej. Samsung)" className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
                </div>
                <input name="deviceModel" required placeholder="Modelo (ej. Galaxy S23)" className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                <input name="devicePassword" placeholder="Contraseña / Patrón (opcional)" className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>

              {/* Condiciones checkboxes */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "isPoweredOn", label: "Enciende", icon: Zap },
                  { name: "isWet", label: "Con humedad", icon: Droplet },
                  { name: "hasSim", label: "Con SIM", icon: Cpu },
                  { name: "hasCase", label: "Con funda", icon: Package },
                ].map(({ name, label, icon: Icon }) => (
                  <label key={name} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-background cursor-pointer hover:border-primary/40 transition-colors text-sm">
                    <input type="checkbox" name={name} className="rounded" />
                    <Icon className="w-3.5 h-3.5 text-foreground/40" />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Diagnóstico inicial */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground/40 mb-3">Falla Reportada</h3>
            <textarea name="problemDescription" rows={3} placeholder="Descripción del problema según el cliente..." className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none" />
          </section>

          {/* Técnico y costo estimado */}
          <section className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/40 block mb-2">Técnico</label>
              <select name="techId" className="w-full px-3 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40">
                <option value="">Sin asignar</option>
                {technicians.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/40 block mb-2">Costo estimado</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground/40 font-mono">$</span>
                <input name="estimatedCost" type="number" step="0.01" min="0" placeholder="0.00" className="w-full pl-7 pr-4 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
              </div>
            </div>
          </section>

          {/* Feedback */}
          {result && (
            <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl text-sm font-medium ${result.ok ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400" : "bg-red-500/15 border border-red-500/30 text-red-400"}`}>
              <div className="flex items-center gap-2">
                {result.ok ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{result.msg}</span>
              </div>
              {result.ok && result.repairId && (
                <a
                  href={`/reparaciones/${result.repairId}/print`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimir Nota
                </a>
              )}
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-semibold hover:bg-border/50 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-bold transition-colors disabled:opacity-50">
              {isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Registrando...</> : "Registrar Reparación"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

