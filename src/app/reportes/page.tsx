// ============================================================
// Módulo: Reportes de Sucursal
// Responsable: Abraham Lopez Carpio
// ============================================================

import { getSalesReport, getInventoryReport } from "@/actions/reports";
import ReportesClient from "./ReportesClient";

export default async function ReportesPage() {
  const [salesData, inventoryData] = await Promise.all([
    getSalesReport(),
    getInventoryReport(),
  ]);

  return (
    <ReportesClient
      initialSales={salesData}
      initialInventory={inventoryData}
    />
  );
}
