// ============================================================
// Módulo: Inventario & Refacciones (Control de Stock)
// Responsable: Camila
// Archivos relacionados: src/actions/inventory.ts
// ============================================================

import { getInventory, getInventoryStats, getBranches } from "@/actions/inventory";
import { InventoryView } from "./InventoryView";

export const dynamic = "force-dynamic";

export default async function InventarioPage() {
  const [items, stats, branches] = await Promise.all([
    getInventory(),
    getInventoryStats(),
    getBranches(),
  ]);

  return (
    <InventoryView
      initialItems={items}
      initialStats={stats}
      branches={branches}
    />
  );
}
