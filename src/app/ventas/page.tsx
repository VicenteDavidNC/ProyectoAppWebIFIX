import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getInventoryForSale, getSalesToday } from "@/actions/sales";
import { POSView } from "@/components/POSView";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function VentasPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  // Obtener la sucursal activa dinámicamente de la base de datos
  const firstBranch = await prisma.branch.findFirst({ orderBy: { id: "asc" } });
  const branchId = firstBranch?.id ?? 1;

  const [inventory, salesToday] = await Promise.all([
    getInventoryForSale(branchId),
    getSalesToday(branchId),
  ]);

  return (
    <POSView
      inventory={inventory}
      salesToday={salesToday}
      branchId={branchId}
    />
  );
}
