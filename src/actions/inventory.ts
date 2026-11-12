"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// TODO: Obtener inventario de una sucursal
export async function getInventory(branchId: number) {
  return prisma.inventoryItem.findMany({
    where: { branchId },
    orderBy: { name: "asc" },
  });
}

// TODO: Crear item de inventario
export async function createInventoryItemAction(formData: FormData) {
  // TODO: extraer campos y validar
  revalidatePath("/inventario");
}

// TODO: Editar item de inventario
export async function updateInventoryItemAction(id: number, formData: FormData) {
  // TODO: actualizar en BD
  revalidatePath("/inventario");
}

// TODO: Eliminar item de inventario
export async function deleteInventoryItemAction(id: number) {
  // TODO: eliminar de BD
  revalidatePath("/inventario");
}

