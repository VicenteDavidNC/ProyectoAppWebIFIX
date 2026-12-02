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
      items: {
        select: {
          id: true,
          inventoryItemId: true,
          quantity: true,
          unitPrice: true,
          subtotal: true,
          inventoryItem: { select: { name: true } },
        },
      },
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Cancelar una venta completa y devolver todo el stock al inventario.
 */
export async function cancelSaleAction(saleId: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("No autenticado");

  await prisma.$transaction(async (tx) => {
    const sale = await tx.sale.findUnique({
      where: { id: saleId },
      include: { items: true },
    });

    if (!sale) {
      throw new Error("La venta no existe o ya fue cancelada.");
    }

    for (const item of sale.items) {
      await tx.inventoryItem.update({
        where: { id: item.inventoryItemId },
        data: { stock: { increment: item.quantity } },
      });
    }

    await tx.sale.delete({ where: { id: saleId } });
  });

  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/dashboard");
  revalidatePath("/reportes");

  return { ok: true };
}

/**
 * Cancelar un producto específico de una venta ya cobrada,
 * devolver su stock al inventario y recalcular el total (o eliminar la venta si era el único producto).
 */
export async function cancelSaleItemAction(saleItemId: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("No autenticado");

  const result = await prisma.$transaction(async (tx) => {
    const saleItem = await tx.saleItem.findUnique({
      where: { id: saleItemId },
      include: {
        inventoryItem: { select: { name: true } },
        sale: { include: { items: true } },
      },
    });

    if (!saleItem) {
      throw new Error("El producto de la venta no existe o ya fue cancelado.");
    }

    await tx.inventoryItem.update({
      where: { id: saleItem.inventoryItemId },
      data: { stock: { increment: saleItem.quantity } },
    });

    const remainingItems = saleItem.sale.items.filter((i) => i.id !== saleItemId);

    if (remainingItems.length === 0) {
      await tx.sale.delete({ where: { id: saleItem.saleId } });
      return {
        saleDeleted: true,
        itemName: saleItem.inventoryItem.name,
        quantity: saleItem.quantity,
      };
    }

    const newTotal = remainingItems.reduce((sum, i) => sum + i.subtotal, 0);

    await tx.saleItem.delete({ where: { id: saleItemId } });
    await tx.sale.update({
      where: { id: saleItem.saleId },
      data: { total: newTotal },
    });

    return {
      saleDeleted: false,
      itemName: saleItem.inventoryItem.name,
      quantity: saleItem.quantity,
    };
  });

  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/dashboard");
  revalidatePath("/reportes");

  return { ok: true, ...result };
}
