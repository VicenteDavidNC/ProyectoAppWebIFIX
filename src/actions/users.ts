"use server";

// ============================================================
// Server Actions: Empleados / Usuarios (CU-08 Gestión de Personal)
// Responsable: Jonathan
// ============================================================

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export interface EmployeeData {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  role: string;
  branchName?: string;
  branchId?: number | null;
  createdAt?: Date;
}

/**
 * Verificar que el usuario actual tenga rol ADMIN en la base de datos.
 */
async function requireAdmin(): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return { ok: false, error: "No autenticado." };
  }

  const sessionUserId = parseInt((session.user as { id?: string })?.id || "0", 10);
  const dbUser = sessionUserId
    ? await prisma.user.findUnique({ where: { id: sessionUserId }, select: { role: true } })
    : session.user.email
    ? await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true } })
    : null;

  const effectiveRole = dbUser?.role || (session.user as { role?: string }).role;
  if (effectiveRole !== Role.ADMIN) {
    return {
      ok: false,
      error: "Acceso denegado: solo el administrador puede agregar, modificar o eliminar empleados.",
    };
  }

  return { ok: true };
}

/**
 * Obtener todos los colaboradores / empleados directamente de la base de datos
 */
export async function getUsers(): Promise<EmployeeData[]> {
  try {
    const users = await prisma.user.findMany({
      include: { branches: true },
      orderBy: { id: "desc" },
    });

    return users.map((u) => ({
      id: u.id,
      name: u.name || "Sin Nombre",
      email: u.email,
      phone: u.phone,
      address: null,
      role: u.role || "RECEPTIONIST",
      branchName: u.branches?.[0]?.name || "Sin Sucursal",
      branchId: u.branches?.[0]?.id || null,
      createdAt: u.createdAt,
    }));
  } catch (error) {
    console.error("Error al obtener usuarios de la base de datos:", error);
    return [];
  }
}

/**
 * Obtener listado de sucursales activas
 */
export async function getBranches() {
  try {
    const branches = await prisma.branch.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, address: true },
    });

    if (branches.length > 0) return branches;
  } catch (error) {
    console.error("Error al obtener sucursales:", error);
  }

  return [];
}

/**
 * Crear un nuevo empleado en la base de datos (Solo Administrador)
 */
export async function createUserAction(formData: FormData) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    const name = formData.get("name")?.toString()?.trim();
    const email = formData.get("email")?.toString()?.trim();
    const phone = formData.get("phone")?.toString()?.trim() || null;
    const password = formData.get("password")?.toString();
    const roleRaw = formData.get("role")?.toString() || "RECEPTIONIST";
    const branchIdStr = formData.get("branchId")?.toString();
    const branchId = branchIdStr ? parseInt(branchIdStr, 10) : null;

    if (!name || !email || !password) {
      return { success: false, error: "Nombre, usuario/email y contraseña son obligatorios." };
    }

    // Verificar si el correo o usuario ya existe
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      return { success: false, error: `El usuario o correo "${email}" ya se encuentra registrado.` };
    }

    // Mapear rol a los valores válidos del Enum de Prisma
    let roleEnum: Role = Role.RECEPTIONIST;
    if (roleRaw === "ADMIN" || roleRaw === "MANAGER") {
      roleEnum = Role.ADMIN;
    } else if (roleRaw === "TECHNICIAN") {
      roleEnum = Role.TECHNICIAN;
    } else {
      roleEnum = Role.RECEPTIONIST;
    }

    // Validar sucursal si se especificó
    let branchConnect = undefined;
    if (branchId && !isNaN(branchId)) {
      const branchExists = await prisma.branch.findUnique({ where: { id: branchId } });
      if (branchExists) {
        branchConnect = { connect: [{ id: branchId }] };
      } else {
        const firstBranch = await prisma.branch.findFirst({ orderBy: { id: "asc" } });
        if (firstBranch) {
          branchConnect = { connect: [{ id: firstBranch.id }] };
        }
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role: roleEnum,
        ...(branchConnect ? { branches: branchConnect } : {}),
      },
      include: {
        branches: true,
      },
    });

    revalidatePath("/usuarios");
    revalidatePath("/dashboard");
    revalidatePath("/reparaciones");

    return {
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        branchName: newUser.branches?.[0]?.name || "Sin Sucursal",
        branchId: newUser.branches?.[0]?.id || null,
        createdAt: newUser.createdAt,
      },
    };
  } catch (err: any) {
    console.error("Error en createUserAction:", err);
    return { success: false, error: err.message || "Error al registrar empleado en la base de datos." };
  }
}

/**
 * Actualizar datos de un empleado existente (Solo Administrador)
 */
export async function updateUserAction(id: number, formData: FormData) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    const name = formData.get("name")?.toString()?.trim();
    const email = formData.get("email")?.toString()?.trim();
    const phone = formData.get("phone")?.toString()?.trim() || null;
    const password = formData.get("password")?.toString();
    const roleRaw = formData.get("role")?.toString() || "RECEPTIONIST";
    const branchIdStr = formData.get("branchId")?.toString();
    const branchId = branchIdStr ? parseInt(branchIdStr, 10) : null;

    if (!name || !email) {
      return { success: false, error: "Nombre y usuario/email son obligatorios." };
    }

    // Verificar si el nuevo email está ocupado por otro usuario
    const duplicate = await prisma.user.findFirst({
      where: {
        email,
        NOT: { id },
      },
    });

    if (duplicate) {
      return { success: false, error: `El usuario o correo "${email}" ya está en uso por otro colaborador.` };
    }

    let roleEnum: Role = Role.RECEPTIONIST;
    if (roleRaw === "ADMIN" || roleRaw === "MANAGER") {
      roleEnum = Role.ADMIN;
    } else if (roleRaw === "TECHNICIAN") {
      roleEnum = Role.TECHNICIAN;
    } else {
      roleEnum = Role.RECEPTIONIST;
    }

    const updateData: any = {
      name,
      email,
      phone,
      role: roleEnum,
    };

    if (password && password.trim().length > 0) {
      updateData.password = await bcrypt.hash(password.trim(), 10);
    }

    if (branchId && !isNaN(branchId)) {
      const branchExists = await prisma.branch.findUnique({ where: { id: branchId } });
      if (branchExists) {
        updateData.branches = { set: [{ id: branchId }] };
      }
    }

    await prisma.user.update({
      where: { id },
      data: updateData,
    });

    revalidatePath("/usuarios");
    revalidatePath("/dashboard");
    revalidatePath("/reparaciones");

    return { success: true };
  } catch (err: any) {
    console.error("Error en updateUserAction:", err);
    return { success: false, error: err.message || "Error al actualizar empleado en la base de datos." };
  }
}

/**
 * Eliminar empleado con validación de historial (Solo Administrador)
 */
export async function deleteUserAction(id: number) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return { success: false, error: auth.error };
    }

    const userWithDeps = await prisma.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: { sales: true, repairs: true },
        },
      },
    });

    if (!userWithDeps) {
      return { success: false, error: "El empleado no existe o ya fue eliminado." };
    }

    if (userWithDeps._count.sales > 0 || userWithDeps._count.repairs > 0) {
      return {
        success: false,
        error: `No se puede eliminar a "${userWithDeps.name || userWithDeps.email}" porque tiene ${userWithDeps._count.sales} ventas y/o ${userWithDeps._count.repairs} órdenes de servicio registradas a su nombre.`,
      };
    }

    await prisma.user.delete({ where: { id } });

    revalidatePath("/usuarios");
    revalidatePath("/dashboard");
    revalidatePath("/reparaciones");

    return { success: true };
  } catch (err: any) {
    console.error("Error en deleteUserAction:", err);
    return { success: false, error: err.message || "Error al eliminar empleado de la base de datos." };
  }
}
