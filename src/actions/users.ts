"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

// TODO: Obtener todos los usuarios
export async function getUsers() {
  return prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

// TODO: Crear usuario / empleado
export async function createUserAction(formData: FormData) {
  // TODO: validar campos, hashear contraseña y crear
  revalidatePath("/usuarios");
}

// TODO: Editar usuario
export async function updateUserAction(id: number, formData: FormData) {
  // TODO: actualizar en BD
  revalidatePath("/usuarios");
}

// TODO: Eliminar usuario
export async function deleteUserAction(id: number) {
  await prisma.user.delete({ where: { id } });
  revalidatePath("/usuarios");
}

