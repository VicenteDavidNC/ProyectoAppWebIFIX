"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// TODO: Registrar una venta (POS)
export async function createSaleAction(formData: FormData) {
  // TODO: procesar items del carrito y registrar venta
  revalidatePath("/ventas");
}

// TODO: Obtener historial de ventas
export async function getSales(branchId: number) {
  return prisma.sale.findMany({
    where: { branchId },
    include: { items: { include: { inventoryItem: true } }, user: true },
    orderBy: { createdAt: "desc" },
  });
}

