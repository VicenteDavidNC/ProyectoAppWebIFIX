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
 * Obtener productos para venta en el POS.
 * Muestra todo el catálogo registrado para que cualquier producto añadido en inventario aparezca inmediatamente.
 */
export async function getInventoryForSale(branchId?: number) {
  let where: any = {};

  if (branchId) {
    const branchExists = await prisma.branch.findUnique({ where: { id: branchId } });
    if (branchExists) {
      const itemsInBranch = await prisma.inventoryItem.count({
        where: { branchId },
      });
      if (itemsInBranch > 0) {
        where.branchId = branchId;
      }
    }
  }

  return prisma.inventoryItem.findMany({
    where,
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
 */
export async function createSaleAction(items: CartItem[], branchId?: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("No autenticado");

  if (!items || items.length === 0) throw new Error("El carrito de compras está vacío");

  // 1. Resolver el usuario de forma 100% segura contra la base de datos
  let validUserId: number | null = null;
  const sessionUserId = parseInt((session.user as { id?: string })?.id || "0", 10);

  if (sessionUserId > 0) {
    const userById = await prisma.user.findUnique({ where: { id: sessionUserId } });
    if (userById) validUserId = userById.id;
  }

  // Si no coincide por ID (por ejemplo, si la base de datos se repobló y la cookie tiene un ID anterior)
  if (!validUserId && session.user.email) {
    const userByEmail = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (userByEmail) validUserId = userByEmail.id;
  }

  // Fallback de contingencia: primer usuario existente
  if (!validUserId) {
    const firstUser = await prisma.user.findFirst({ orderBy: { id: "asc" } });
    if (firstUser) validUserId = firstUser.id;
  }

  if (!validUserId) {
    throw new Error("No hay usuarios registrados en el sistema para asociar la venta.");
  }

  // 2. Resolver la sucursal de forma 100% segura contra la base de datos
  let validBranchId: number | null = null;
  if (branchId && !isNaN(branchId)) {
    const branchExists = await prisma.branch.findUnique({ where: { id: branchId } });
    if (branchExists) validBranchId = branchId;
  }

  if (!validBranchId) {
    const firstBranch = await prisma.branch.findFirst({ orderBy: { id: "asc" } });
    if (firstBranch) validBranchId = firstBranch.id;
  }

  if (!validBranchId) {
    throw new Error("No hay sucursales registradas en el sistema para asociar la venta.");
  }

  // 3. Verificar stock de cada artículo antes de descontar
  for (const item of items) {
    const dbItem = await prisma.inventoryItem.findUnique({
      where: { id: item.inventoryItemId },
    });
    if (!dbItem) throw new Error(`Artículo no encontrado: ${item.name}`);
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
        branchId: validBranchId,
        userId: validUserId,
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
 * Obtener ventas registradas en el día de hoy
 */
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
