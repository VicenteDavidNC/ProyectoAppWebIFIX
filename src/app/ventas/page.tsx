import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getInventoryForSale, getSalesToday } from "@/actions/sales";
import { POSView } from "@/components/POSView";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function VentasPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const params = await searchParams;
  const requestedBranchId = params?.branchId ? parseInt(params.branchId, 10) : null;

  // Obtener usuario y sus sucursales asignadas
  const sessionUserId = parseInt((session.user as { id?: string })?.id || "0", 10);
  const dbUser = sessionUserId
    ? await prisma.user.findUnique({
        where: { id: sessionUserId },
        include: { branches: { orderBy: { id: "asc" }, select: { id: true, name: true } } },
      })
    : session.user.email
    ? await prisma.user.findUnique({
        where: { email: session.user.email },
        include: { branches: { orderBy: { id: "asc" }, select: { id: true, name: true } } },
      })
    : null;

  const isAdmin = dbUser?.role === "ADMIN";
  let availableBranches: { id: number; name: string }[] = [];

  if (isAdmin) {
    availableBranches = await prisma.branch.findMany({
      orderBy: { id: "asc" },
      select: { id: true, name: true },
    });
  } else if (dbUser && dbUser.branches.length > 0) {
    availableBranches = dbUser.branches;
  } else {
    const firstBranch = await prisma.branch.findFirst({
      orderBy: { id: "asc" },
      select: { id: true, name: true },
    });
    if (firstBranch) availableBranches = [firstBranch];
  }

  // Determinar la sucursal activa (respetando permisos)
  const matchingRequested = requestedBranchId
    ? availableBranches.find((b) => b.id === requestedBranchId)
    : undefined;

  const activeBranch = matchingRequested ?? availableBranches[0] ?? { id: 1, name: "Sucursal" };

  const [inventory, salesToday] = await Promise.all([
    getInventoryForSale(activeBranch.id),
    getSalesToday(activeBranch.id),
  ]);

  return (
    <POSView
      inventory={inventory}
      salesToday={salesToday}
      branchId={activeBranch.id}
      branchName={activeBranch.name}
      branches={availableBranches}
    />
  );
}
