"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export type CartItem = {
  inventoryItemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
};

export async function getInventoryForSale(branchId: number) {
  return prisma.inventoryItem.findMany({
    where: { branchId, stock: { gt: 0 } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, sku: true, price: true, stock: true, category: true },
  });
}

export async function createSaleAction(items: CartItem[], branchId: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("No autenticado");

  const userId = parseInt((session.user as { id: string }).id);

  if (!items || items.length === 0) throw new Error("El carrito está vacío");

  // Verificar stock de cada artículo antes de registrar
  for (const item of items) {
    const dbItem = await prisma.inventoryItem.findUnique({
      where: { id: item.inventoryItemId },
    });
    if (!dbItem) throw new Error(`Artículo no encontrado: ${item.name}`);
    if (dbItem.stock < item.quantity)
      throw new Error(`Stock insuficiente para: ${item.name} (disponible: ${dbItem.stock})`);
  }

  const total = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  // Crear venta y descontar stock en una sola transacción
  await prisma.$transaction([
    prisma.sale.create({
      data: {
        total,
        branchId,
        userId,
        items: {
          create: items.map((i) => ({
            inventoryItemId: i.inventoryItemId,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            subtotal: i.unitPrice * i.quantity,
          })),
        },
      },
    }),
    ...items.map((i) =>
      prisma.inventoryItem.update({
        where: { id: i.inventoryItemId },
        data: { stock: { decrement: i.quantity } },
      })
    ),
  ]);

  revalidatePath("/ventas");
  revalidatePath("/inventario");
  return { ok: true };
}

export async function getSalesToday(branchId: number) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  return prisma.sale.findMany({
    where: { branchId, createdAt: { gte: start } },
    include: {
      items: { include: { inventoryItem: { select: { name: true } } } },
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}
