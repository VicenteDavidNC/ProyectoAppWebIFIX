"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { RepairStatus } from "@prisma/client";

function generateTicket(): string {
  const date = new Date();
  const yy = String(date.getFullYear()).slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `REP-${yy}${mm}${dd}-${rand}`;
}

export async function getRepairs(branchId?: number) {
  return prisma.repair.findMany({
    where: branchId ? { branchId } : undefined,
    include: {
      branch: { select: { id: true, name: true } },
      technician: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getTechnicians() {
  return prisma.user.findMany({
    where: { role: { in: ["ADMIN", "TECHNICIAN"] } },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });
}

export async function createRepairAction(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "No autenticado" };

  const customerName = formData.get("customerName")?.toString()?.trim();
  const customerPhone = formData.get("customerPhone")?.toString()?.trim() || null;
  const customerEmail = formData.get("customerEmail")?.toString()?.trim() || null;
  const deviceBrand = formData.get("deviceBrand")?.toString()?.trim();
  const deviceModel = formData.get("deviceModel")?.toString()?.trim();
  const devicePassword = formData.get("devicePassword")?.toString()?.trim() || null;
  const isPoweredOn = formData.get("isPoweredOn") === "on";
  const isWet = formData.get("isWet") === "on";
  const hasSim = formData.get("hasSim") === "on";
  const hasCase = formData.get("hasCase") === "on";
  const problemDescription = formData.get("problemDescription")?.toString()?.trim() || null;
  const estimatedCost = parseFloat(formData.get("estimatedCost")?.toString() || "0") || null;

  // Validación y resolución segura de sucursal
  let branchId = parseInt(formData.get("branchId")?.toString() || "0", 10);
  if (!branchId || isNaN(branchId)) {
    const firstBranch = await prisma.branch.findFirst({ orderBy: { id: "asc" } });
    branchId = firstBranch?.id ?? 1;
  } else {
    const branchExists = await prisma.branch.findUnique({ where: { id: branchId } });
    if (!branchExists) {
      const firstBranch = await prisma.branch.findFirst({ orderBy: { id: "asc" } });
      branchId = firstBranch?.id ?? branchId;
    }
  }

  // Validación de técnico
  let validTechId: number | null = null;
  const rawTechId = formData.get("techId");
  if (rawTechId) {
    const parsedTech = parseInt(rawTechId.toString(), 10);
    if (!isNaN(parsedTech)) {
      const techUser = await prisma.user.findUnique({ where: { id: parsedTech } });
      if (techUser) validTechId = parsedTech;
    }
  }

  if (!customerName || !deviceBrand || !deviceModel) {
    return { error: "Nombre del cliente, marca y modelo son obligatorios." };
  }

  try {
    const ticketNumber = generateTicket();
    const created = await prisma.repair.create({
      data: {
        ticketNumber,
        customerName,
        customerPhone,
        customerEmail,
        deviceBrand,
        deviceModel,
        devicePassword,
        isPoweredOn,
        isWet,
        hasSim,
        hasCase,
        problemDescription,
        estimatedCost,
        branchId,
        ...(validTechId ? { techId: validTechId } : {}),
      },
    });
    revalidatePath("/reparaciones");
    revalidatePath("/dashboard");
    return { success: true, ticketNumber, repairId: created.id };
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Error al crear la reparación." };
  }
}

export async function updateRepairStatusAction(repairId: number, status: RepairStatus) {
  try {
    await prisma.repair.update({ where: { id: repairId }, data: { status } });
    revalidatePath("/reparaciones");
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { error: "No se pudo actualizar el estado." };
  }
}

export async function updateRepairNotesAction(repairId: number, diagnosis: string, repairNotes: string, finalCost: number | null) {
  try {
    await prisma.repair.update({
      where: { id: repairId },
      data: { diagnosis, repairNotes, finalCost },
    });
    revalidatePath("/reparaciones");
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { error: "No se pudo guardar el diagnóstico." };
  }
}

export async function deleteRepairAction(repairId: number) {
  try {
    await prisma.repair.delete({ where: { id: repairId } });
    revalidatePath("/reparaciones");
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { error: "No se pudo eliminar la reparación." };
  }
}
