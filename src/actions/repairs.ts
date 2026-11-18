"use server";

// ============================================================
// Server Actions: Reparaciones
// Responsable: Vicente
// ============================================================

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getRepairs(branchId: number) {
  return prisma.repair.findMany({
    where: { branchId },
    orderBy: { createdAt: "desc" },
  });
}

export async function createRepairAction(formData: FormData) {
  // TODO
  revalidatePath("/reparaciones");
}

export async function updateRepairStatusAction(repairId: number, status: string) {
  // TODO
  revalidatePath("/reparaciones");
}

export async function deleteRepairAction(repairId: number) {
  // TODO
  revalidatePath("/reparaciones");
}
