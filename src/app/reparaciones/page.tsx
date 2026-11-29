import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getRepairs, getTechnicians } from "@/actions/repairs";
import { RepairsView } from "@/components/RepairsView";

export const dynamic = "force-dynamic";

export default async function ReparacionesPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const branchId = 1;

  const [repairs, technicians] = await Promise.all([
    getRepairs(branchId),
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
