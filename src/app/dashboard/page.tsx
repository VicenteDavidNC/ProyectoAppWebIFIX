// ============================================================
// Módulo: Panel Principal (Dashboard)
// Responsable: Abraham Lopez Carpio
// ============================================================

import { getDashboardData } from "@/actions/reports";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { metrics, movements, userBranch } = await getDashboardData();
  const displayUser = {
    ...userBranch,
    usuario: session.user?.name || session.user?.email || userBranch.usuario,
  };

  return (
    <DashboardClient
      initialMetrics={metrics}
      initialMovements={movements}
      userBranch={displayUser}
    />
  );
}
