"use server";

// ============================================================
// Server Actions: Empleados / Usuarios
// Responsable: Jonathan
// ============================================================

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getUsers() {
  return prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createUserAction(formData: FormData) {
  // TODO
  revalidatePath("/usuarios");
}

export async function updateUserAction(id: number, formData: FormData) {
  // TODO
  revalidatePath("/usuarios");
}

export async function deleteUserAction(id: number) {
  await prisma.user.delete({ where: { id } });
  revalidatePath("/usuarios");
}
