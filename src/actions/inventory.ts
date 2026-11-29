"use server";

// ============================================================
// Server Actions: Inventario & Control de Stock
// Responsable: Camila
// ============================================================

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { ItemCategory } from "@prisma/client";

export interface InventoryItemInput {
  name: string;
  sku?: string | null;
  category: ItemCategory;
  description?: string | null;
  price: number;
  cost: number;
  stock?: number;
  branchId: number;
}

/**
 * Obtener listado de artículos de inventario.
 * Filtrado exclusivamente por ID o por Nombre.
 */
export async function getInventory(
  search?: string,
  filterBy: "ALL" | "ID" | "NAME" = "ALL"
) {
  const query = search?.trim();

  if (!query) {
    return prisma.inventoryItem.findMany({
      include: {
        branch: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: { saleItems: true },
        },
      },
      orderBy: { id: "asc" },
    });
  }

  const numericId = parseInt(query, 10);
  const isNumber = !isNaN(numericId);

  let where: any = {};

  if (filterBy === "ID") {
    if (isNumber) {
      where = { id: numericId };
    } else {
      // Si el filtro es por ID y lo escrito no es numérico, no retorna resultados
      return [];
    }
  } else if (filterBy === "NAME") {
    where = { name: { contains: query } };
  } else {
    // "ALL": Buscar por ID o por Nombre
    if (isNumber) {
      where = {
        OR: [
          { id: numericId },
          { name: { contains: query } },
        ],
      };
    } else {
      where = { name: { contains: query } };
    }
  }

  return prisma.inventoryItem.findMany({
    where,
    include: {
      branch: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: { saleItems: true },
      },
    },
    orderBy: { id: "asc" },
  });
}

/**
 * Obtener un artículo por su ID
 */
export async function getInventoryItem(id: number) {
  return prisma.inventoryItem.findUnique({
    where: { id },
    include: {
      branch: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

/**
 * Obtener todas las sucursales disponibles
 */
export async function getBranches() {
  return prisma.branch.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      address: true,
      phone: true,
    },
  });
}

/**
 * Métricas generales y valorización del inventario
 */
export async function getInventoryStats(branchId?: number) {
  const where = branchId && branchId > 0 ? { branchId } : {};

  const items = await prisma.inventoryItem.findMany({
    where,
    select: {
      id: true,
      stock: true,
      cost: true,
      price: true,
    },
  });

  const totalProducts = items.length;
  let totalUnits = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  let totalCostValuation = 0;
  let totalRetailValuation = 0;

  for (const item of items) {
    totalUnits += item.stock;
    if (item.stock === 0) {
      outOfStockCount++;
    } else if (item.stock <= 5) {
      lowStockCount++;
    }
    totalCostValuation += item.cost * item.stock;
    totalRetailValuation += item.price * item.stock;
  }

  return {
    totalProducts,
    totalUnits,
    lowStockCount,
    outOfStockCount,
    criticalCount: lowStockCount + outOfStockCount,
    totalCostValuation,
    totalRetailValuation,
    estimatedProfit: totalRetailValuation - totalCostValuation,
  };
}

/**
 * Registrar un nuevo artículo en el inventario
 */
export async function createInventoryItemAction(data: FormData | InventoryItemInput) {
  try {
    let name: string;
    let sku: string | null = null;
    let category: ItemCategory = ItemCategory.SPARE_PART;
    let description: string | null = null;
    let price: number;
    let cost: number;
    let stock: number = 0;
    let branchId: number;

    if (data instanceof FormData) {
      name = String(data.get("name") || "").trim();
      sku = data.get("sku") ? String(data.get("sku")).trim() : null;
      category = (data.get("category") as ItemCategory) || ItemCategory.SPARE_PART;
      description = data.get("description") ? String(data.get("description")).trim() : null;
      price = parseFloat(String(data.get("price") || "0"));
      cost = parseFloat(String(data.get("cost") || "0"));
      stock = parseInt(String(data.get("stock") || "0"), 10);
      branchId = parseInt(String(data.get("branchId") || "0"), 10);
    } else {
      name = data.name?.trim() || "";
      sku = data.sku?.trim() || null;
      category = data.category || ItemCategory.SPARE_PART;
      description = data.description?.trim() || null;
      price = Number(data.price);
      cost = Number(data.cost);
      stock = Number(data.stock ?? 0);
      branchId = Number(data.branchId);
    }

    if (!name || name.length < 2) {
      return { success: false, error: "El nombre del artículo es obligatorio (mínimo 2 caracteres)." };
    }
    if (isNaN(price) || price < 0) {
      return { success: false, error: "El precio de venta debe ser un número válido mayor o igual a 0." };
    }
    if (isNaN(cost) || cost < 0) {
      return { success: false, error: "El costo de compra debe ser un número válido mayor o igual a 0." };
    }
    if (isNaN(stock) || stock < 0) {
      return { success: false, error: "El stock debe ser un entero mayor o igual a 0." };
    }
    if (isNaN(branchId) || branchId <= 0) {
      return { success: false, error: "Debes seleccionar una sucursal válida." };
    }

    const branch = await prisma.branch.findUnique({ where: { id: branchId } });
    if (!branch) {
      return { success: false, error: "La sucursal seleccionada no existe en la base de datos." };
    }

    const item = await prisma.inventoryItem.create({
      data: {
        name,
        sku: sku || null,
        category,
        description: description || null,
        price,
        cost,
        stock,
        branchId,
      },
      include: {
        branch: { select: { id: true, name: true } },
      },
    });

    revalidatePath("/inventario");
    revalidatePath("/dashboard");
    revalidatePath("/ventas");

    return { success: true, item };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Ocurrió un error al registrar el artículo.",
    };
  }
}

/**
 * Modificar un artículo existente
 */
export async function updateInventoryItemAction(
  id: number,
  data: FormData | Partial<InventoryItemInput>
) {
  try {
    let name: string;
    let sku: string | null = null;
    let category: ItemCategory = ItemCategory.SPARE_PART;
    let description: string | null = null;
    let price: number;
    let cost: number;
    let stock: number | undefined = undefined;
    let branchId: number;

    if (data instanceof FormData) {
      name = String(data.get("name") || "").trim();
      sku = data.get("sku") ? String(data.get("sku")).trim() : null;
      category = (data.get("category") as ItemCategory) || ItemCategory.SPARE_PART;
      description = data.get("description") ? String(data.get("description")).trim() : null;
      price = parseFloat(String(data.get("price") || "0"));
      cost = parseFloat(String(data.get("cost") || "0"));
      if (data.has("stock")) {
        stock = parseInt(String(data.get("stock") || "0"), 10);
      }
      branchId = parseInt(String(data.get("branchId") || "0"), 10);
    } else {
      name = data.name?.trim() || "";
      sku = data.sku?.trim() || null;
      category = data.category || ItemCategory.SPARE_PART;
      description = data.description?.trim() || null;
      price = Number(data.price);
      cost = Number(data.cost);
      if (data.stock !== undefined) {
        stock = Number(data.stock);
      }
      branchId = Number(data.branchId);
    }

    if (!name || name.length < 2) {
      return { success: false, error: "El nombre del artículo es obligatorio." };
    }
    if (isNaN(price) || price < 0) {
      return { success: false, error: "El precio de venta debe ser un número válido." };
    }
    if (isNaN(cost) || cost < 0) {
      return { success: false, error: "El costo de compra debe ser un número válido." };
    }
    if (isNaN(branchId) || branchId <= 0) {
      return { success: false, error: "Debes seleccionar una sucursal válida." };
    }

    const updateData: any = {
      name,
      sku: sku || null,
      category,
      description: description || null,
      price,
      cost,
      branchId,
    };

    if (stock !== undefined && !isNaN(stock) && stock >= 0) {
      updateData.stock = stock;
    }

    const item = await prisma.inventoryItem.update({
      where: { id },
      data: updateData,
      include: {
        branch: { select: { id: true, name: true } },
      },
    });

    revalidatePath("/inventario");
    revalidatePath("/dashboard");
    revalidatePath("/ventas");

    return { success: true, item };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Ocurrió un error al actualizar el artículo.",
    };
  }
}

/**
 * Control y ajuste de stock (Entrada, Salida/Merma, o Conteo Físico)
 */
export async function adjustStockAction(
  id: number,
  adjustment: {
    type: "ADD" | "SUBTRACT" | "SET";
    quantity: number;
    reason?: string;
  }
) {
  try {
    const item = await prisma.inventoryItem.findUnique({
      where: { id },
      select: { id: true, stock: true, name: true },
    });

    if (!item) {
      return { success: false, error: "Artículo no encontrado." };
    }

    const qty = Math.max(0, Math.floor(adjustment.quantity));
    let newStock = item.stock;

    if (adjustment.type === "ADD") {
      newStock = item.stock + qty;
    } else if (adjustment.type === "SUBTRACT") {
      if (item.stock < qty) {
        return {
          success: false,
          error: `No puedes retirar ${qty} unidades. Stock actual disponible: ${item.stock}`,
        };
      }
      newStock = item.stock - qty;
    } else if (adjustment.type === "SET") {
      newStock = qty;
    }

    const updated = await prisma.inventoryItem.update({
      where: { id },
      data: { stock: newStock },
    });

    revalidatePath("/inventario");
    revalidatePath("/dashboard");
    revalidatePath("/ventas");

    return {
      success: true,
      item: updated,
      previousStock: item.stock,
      newStock: updated.stock,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Ocurrió un error al ajustar el stock.",
    };
  }
}

/**
 * Eliminar artículo de inventario (con validación de historial de ventas)
 */
export async function deleteInventoryItemAction(id: number) {
  try {
    const itemWithSales = await prisma.inventoryItem.findUnique({
      where: { id },
      include: {
        _count: {
          select: { saleItems: true },
        },
      },
    });

    if (!itemWithSales) {
      return { success: false, error: "El artículo no existe o ya fue eliminado." };
    }

    if (itemWithSales._count.saleItems > 0) {
      return {
        success: false,
        error: `No se puede eliminar "${itemWithSales.name}" porque tiene ${itemWithSales._count.saleItems} venta(s) registrada(s). Para darlo de baja, puedes ajustar su stock a 0.`,
      };
    }

    await prisma.inventoryItem.delete({
      where: { id },
    });

    revalidatePath("/inventario");
    revalidatePath("/dashboard");
    revalidatePath("/ventas");

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Ocurrió un error al eliminar el artículo.",
    };
  }
}
