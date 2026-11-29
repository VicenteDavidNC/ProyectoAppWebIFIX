import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getInventoryForSale, getSalesToday } from "@/actions/sales";
import { POSView } from "@/components/POSView";

export const dynamic = "force-dynamic";

export default async function VentasPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  // Usamos sucursal 1 por default — cuando haya multi-sucursal se lee del perfil del usuario
  const branchId = 1;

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
