import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getRepairs, getTechnicians } from "@/actions/repairs";
import { RepairsView } from "@/components/RepairsView";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ReparacionesPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  // Obtener la sucursal activa dinámicamente de la base de datos
  const firstBranch = await prisma.branch.findFirst({ orderBy: { id: "asc" } });
  const branchId = firstBranch?.id ?? 1;

  const [repairs, technicians] = await Promise.all([
    getRepairs(),
    getTechnicians(),
  ]);

  return (
    <RepairsView
      repairs={repairs}
      technicians={technicians}
      branchId={branchId}
    />
  );
}
