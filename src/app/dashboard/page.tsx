// ============================================================
// Módulo: Panel Principal (Dashboard)
// Responsable: Abraham Lopez Carpio
// ============================================================

import { getDashboardData } from "@/actions/reports";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const { metrics, movements, userBranch } = await getDashboardData();

  return (
    <DashboardClient
      initialMetrics={metrics}
      initialMovements={movements}
      userBranch={userBranch}
    />
  );
}
