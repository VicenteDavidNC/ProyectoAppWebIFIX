"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// TODO: Obtener todas las reparaciones de una sucursal
export async function getRepairs(branchId: number) {
  return prisma.repair.findMany({
    where: { branchId },
    orderBy: { createdAt: "desc" },
  });
}

// TODO: Crear una nueva reparación
export async function createRepairAction(formData: FormData) {
  // TODO: extraer campos de formData y validar
  revalidatePath("/reparaciones");
}

// TODO: Actualizar el estado de una reparación
export async function updateRepairStatusAction(repairId: number, status: string) {
  // TODO: actualizar status en BD
  revalidatePath("/reparaciones");
}

// TODO: Eliminar una reparación
export async function deleteRepairAction(repairId: number) {
  // TODO: eliminar de BD
  revalidatePath("/reparaciones");
}

