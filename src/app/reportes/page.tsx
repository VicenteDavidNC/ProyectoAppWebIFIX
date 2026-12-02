// ============================================================
// Módulo: Reportes de Sucursal
// Responsable: Abraham Lopez Carpio
// ============================================================

import { getInventoryReport, getReportBranches } from "@/actions/reports";
import ReportesClient from "./ReportesClient";

export const dynamic = "force-dynamic";

export default async function ReportesPage() {
  const [branches, inventoryData] = await Promise.all([
    getReportBranches(),
    getInventoryReport(),
  ]);

  const emptyInitialSales = {
    items: [],
    summary: {
      ventasFacturadas: 0,
      totalTransacciones: 0,
      costoAdquisicion: 0,
      articulosVendidos: 0,
      gananciaNeta: 0,
      margenPorcentaje: 0,
      ticketPromedio: 0,
    },
  };

  return (
    <ReportesClient
      initialSales={emptyInitialSales}
      initialInventory={inventoryData}
      branches={branches}
    />
  );
}
