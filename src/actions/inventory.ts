"use server";

// ============================================================
// Server Actions: Inventario
// Responsable: Camila
// ============================================================

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getInventory(branchId: number) {
  return prisma.inventoryItem.findMany({
    where: { branchId },
    orderBy: { name: "asc" },
  });
}

export async function createInventoryItemAction(formData: FormData) {
  // TODO
  revalidatePath("/inventario");
}

export async function updateInventoryItemAction(id: number, formData: FormData) {
  // TODO
  revalidatePath("/inventario");
}

export async function deleteInventoryItemAction(id: number) {
  // TODO
  revalidatePath("/inventario");
}
