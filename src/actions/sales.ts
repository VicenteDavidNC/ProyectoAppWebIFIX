"use server";

// ============================================================
// Server Actions: Ventas / POS
// Responsable: Vicente
// ============================================================

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createSaleAction(formData: FormData) {
  // TODO
  revalidatePath("/ventas");
}

export async function getSales(branchId: number) {
  return prisma.sale.findMany({
    where: { branchId },
    include: { items: { include: { inventoryItem: true } }, user: true },
    orderBy: { createdAt: "desc" },
  });
}
