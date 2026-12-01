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

/**
 * Obtener productos disponibles exclusivamente en la sucursal indicada.
 */
export async function getInventoryForSale(branchId: number) {
  if (!branchId || isNaN(branchId)) return [];

  return prisma.inventoryItem.findMany({
    where: { branchId },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      sku: true,
      price: true,
      stock: true,
      category: true,
      branchId: true,
    },
  });
}

/**
 * Procesar una venta en caja y descontar stock automáticamente.
 * Valida que los artículos pertenezcan exclusivamente a la sucursal de la caja.
 */
export async function createSaleAction(items: CartItem[], branchId: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("No autenticado");

  if (!items || items.length === 0) throw new Error("El carrito de compras está vacío");

  // 1. Resolver el usuario autenticado contra la base de datos
  let dbUser = null;
  const sessionUserId = parseInt((session.user as { id?: string })?.id || "0", 10);

  if (sessionUserId > 0) {
    dbUser = await prisma.user.findUnique({
      where: { id: sessionUserId },
      include: { branches: { select: { id: true } } },
    });
  }

  if (!dbUser && session.user.email) {
    dbUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { branches: { select: { id: true } } },
    });
  }

  if (!dbUser) {
    throw new Error("Usuario no encontrado en la base de datos.");
  }

  // 2. Validar sucursal y permisos del usuario sobre esa sucursal
  if (!branchId || isNaN(branchId)) {
    throw new Error("Sucursal no especificada.");
  }

  const branchExists = await prisma.branch.findUnique({ where: { id: branchId } });
  if (!branchExists) {
    throw new Error("La sucursal seleccionada no existe.");
  }

  if (dbUser.role !== "ADMIN" && dbUser.branches.length > 0) {
    const hasAccess = dbUser.branches.some((b) => b.id === branchId);
    if (!hasAccess) {
      throw new Error("No tienes permiso para registrar ventas en esta sucursal.");
    }
  }

  // 3. Verificar pertenencia a la sucursal y stock disponible de cada artículo
  for (const item of items) {
    const dbItem = await prisma.inventoryItem.findUnique({
      where: { id: item.inventoryItemId },
    });
    if (!dbItem) throw new Error(`Artículo no encontrado: ${item.name}`);
    if (dbItem.branchId !== branchId) {
      throw new Error(`El artículo "${item.name}" no pertenece a esta sucursal.`);
    }
    if (dbItem.stock < item.quantity) {
      throw new Error(`Stock insuficiente para: ${item.name} (disponibles: ${dbItem.stock})`);
    }
  }

  const total = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  // 4. Crear venta y descontar stock atómicamente en una sola transacción
  await prisma.$transaction([
    prisma.sale.create({
      data: {
        total,
        branchId,
        userId: dbUser.id,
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
  revalidatePath("/reportes");

  return { ok: true };
}

/**
 * Obtener ventas registradas en el día de hoy para la sucursal especificada
 */
export async function getSalesToday(branchId: number) {
  if (!branchId || isNaN(branchId)) return [];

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
