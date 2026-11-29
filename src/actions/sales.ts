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

export async function getInventoryForSale(branchId?: number) {
  let where: any = { stock: { gt: 0 } };

  if (branchId) {
    const branchExists = await prisma.branch.findUnique({ where: { id: branchId } });
    if (branchExists) {
      const itemsInBranch = await prisma.inventoryItem.count({
        where: { branchId, stock: { gt: 0 } },
      });
      if (itemsInBranch > 0) {
        where.branchId = branchId;
      }
    }
  }

  return prisma.inventoryItem.findMany({
    where,
    orderBy: { name: "asc" },
    select: { id: true, name: true, sku: true, price: true, stock: true, category: true },
  });
}

export async function createSaleAction(items: CartItem[], branchId?: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("No autenticado");

  const userId = parseInt((session.user as { id: string }).id, 10);

  if (!items || items.length === 0) throw new Error("El carrito está vacío");

  // Validar y resolver branchId para evitar error de clave foránea
  let validBranchId = branchId;
  if (!validBranchId) {
    const firstBranch = await prisma.branch.findFirst({ orderBy: { id: "asc" } });
    validBranchId = firstBranch?.id;
  } else {
    const branchExists = await prisma.branch.findUnique({ where: { id: validBranchId } });
    if (!branchExists) {
      const firstBranch = await prisma.branch.findFirst({ orderBy: { id: "asc" } });
      validBranchId = firstBranch?.id;
    }
  }

  if (!validBranchId) {
    throw new Error("No hay sucursales registradas en el sistema para asociar la venta.");
  }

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
        branchId: validBranchId,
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
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function getSalesToday(branchId?: number) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const where: any = { createdAt: { gte: start } };

  if (branchId) {
    const branchExists = await prisma.branch.findUnique({ where: { id: branchId } });
    if (branchExists) {
      where.branchId = branchId;
    }
  }

  return prisma.sale.findMany({
    where,
    include: {
      items: { include: { inventoryItem: { select: { name: true } } } },
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}
