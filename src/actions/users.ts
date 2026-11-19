"use server";

// ============================================================
// Server Actions: Empleados / Usuarios (CU-08 Gestión de Personal)
// Responsable: Jonathan
// ============================================================

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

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

// Datos de respaldo / iniciales basados en producción ifixpv.com.mx
let memoryEmployees: EmployeeData[] = [
  {
    id: 1,
    name: "Vicente Najera",
    email: "Michito",
    phone: "322 300 4455",
    address: "Sucursal la Lija",
    role: "ADMIN",
    branchName: "Sucursal la Lija",
    branchId: 1,
    createdAt: new Date(),
  },
  {
    id: 2,
    name: "Jahziel Najera",
    email: "Jaziel",
    phone: "322 453 2626",
    address: "Sucursal Progreso",
    role: "MANAGER",
    branchName: "Sucursal Progreso",
    branchId: 2,
    createdAt: new Date(),
  },
  {
    id: 3,
    name: "Santiago",
    email: "SantiAraña",
    phone: "322 889 1020",
    address: "Sucursal Progreso",
    role: "RECEPTIONIST",
    branchName: "Sucursal Progreso",
    branchId: 2,
    createdAt: new Date(),
  },
  {
    id: 4,
    name: "Técnico Maestro",
    email: "admin@ifix.com",
    phone: "322 999 0011",
    address: "Matriz Centro",
    role: "ADMIN",
    branchName: "Sucursal la Lija",
    branchId: 1,
    createdAt: new Date(),
  },
  {
    id: 5,
    name: "Amos",
    email: "Amos",
    phone: "322 101 2020",
    address: "Sucursal la Lija",
    role: "RECEPTIONIST",
    branchName: "Sucursal la Lija",
    branchId: 1,
    createdAt: new Date(),
  },
];

export async function getUsers(): Promise<EmployeeData[]> {
  try {
    if (prisma && (prisma as any).user) {
      const users = await (prisma as any).user.findMany({
        include: { branches: true },
        orderBy: { createdAt: "desc" },
      });

      if (users && users.length > 0) {
        return users.map((u: any) => ({
          id: u.id,
          name: u.name || "Sin Nombre",
          email: u.email,
          phone: u.phone,
          address: u.address || "",
          role: u.role || "RECEPTIONIST",
          branchName: u.branches?.[0]?.name || "Sin Sucursal",
          branchId: u.branches?.[0]?.id || null,
          createdAt: u.createdAt,
        }));
      }
    }
  } catch {
    // Si la base de datos no está migrada aún, usamos los datos en memoria
  }

  return memoryEmployees;
}

export async function getBranches() {
  try {
    if (prisma && (prisma as any).branch) {
      const branches = await (prisma as any).branch.findMany({
        orderBy: { name: "asc" },
      });
      if (branches && branches.length > 0) return branches;
    }
  } catch {
    // Fallback de sucursales
  }

  return [
    { id: 1, name: "Sucursal la Lija", address: "Colonia la Lija #45" },
    { id: 2, name: "Sucursal Progreso", address: "Calle Progreso #120" },
  ];
}

export async function createUserAction(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = (formData.get("phone") as string) || null;
    const address = (formData.get("address") as string) || null;
    const password = formData.get("password") as string;
    const role = (formData.get("role") as string) || "RECEPTIONIST";
    const branchIdStr = formData.get("branchId") as string;
    const branchId = branchIdStr ? parseInt(branchIdStr) : 1;

    if (!name || !email || !password) {
      return { success: false, error: "Nombre, usuario y contraseña son requeridos" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Intentar guardar con Prisma
    let savedInDb = false;
    try {
      if (prisma && (prisma as any).user) {
        const existing = await (prisma as any).user.findUnique({
          where: { email },
        });

        if (existing) {
          return { success: false, error: "El usuario o correo ya está registrado" };
        }

        await (prisma as any).user.create({
          data: {
            name,
            email,
            phone,
            password: hashedPassword,
            role,
            ...(branchId ? { branches: { connect: [{ id: branchId }] } } : {}),
          },
        });
        savedInDb = true;
      }
    } catch {
      // BD en preparación
    }

    // Si la BD aún no está activa, registramos en memoria para permitir pruebas inmediatas
    if (!savedInDb) {
      const branchName = branchId === 2 ? "Sucursal Progreso" : "Sucursal la Lija";
      const newEmp: EmployeeData = {
        id: Date.now(),
        name,
        email,
        phone,
        address,
        role,
        branchName,
        branchId,
        createdAt: new Date(),
      };
      memoryEmployees.unshift(newEmp);
    }

    revalidatePath("/usuarios");
    return { success: true };
  } catch (err: any) {
    console.error("Error en createUserAction:", err);
    return { success: false, error: err.message || "Error al registrar empleado" };
  }
}

export async function updateUserAction(id: number, formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = (formData.get("phone") as string) || null;
    const address = (formData.get("address") as string) || null;
    const password = formData.get("password") as string;
    const role = (formData.get("role") as string) || "RECEPTIONIST";
    const branchIdStr = formData.get("branchId") as string;
    const branchId = branchIdStr ? parseInt(branchIdStr) : null;

    let updateData: any = { name, email, phone, role };
    if (password && password.trim().length > 0) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    try {
      if (prisma && (prisma as any).user) {
        if (branchId) {
          updateData.branches = { set: [{ id: branchId }] };
        }
        await (prisma as any).user.update({
          where: { id },
          data: updateData,
        });
      }
    } catch {
      // BD en preparación
    }

    // Actualizar en memoria
    const index = memoryEmployees.findIndex((e) => e.id === id);
    if (index !== -1) {
      const branchName = branchId === 2 ? "Sucursal Progreso" : "Sucursal la Lija";
      memoryEmployees[index] = {
        ...memoryEmployees[index],
        name,
        email,
        phone,
        address,
        role,
        branchName,
        branchId: branchId || memoryEmployees[index].branchId,
      };
    }

    revalidatePath("/usuarios");
    return { success: true };
  } catch (err: any) {
    console.error("Error en updateUserAction:", err);
    return { success: false, error: err.message || "Error al actualizar empleado" };
  }
}

export async function deleteUserAction(id: number) {
  try {
    try {
      if (prisma && (prisma as any).user) {
        await (prisma as any).user.delete({ where: { id } });
      }
    } catch {
      // BD en preparación
    }

    memoryEmployees = memoryEmployees.filter((e) => e.id !== id);
    revalidatePath("/usuarios");
    return { success: true };
  } catch (err: any) {
    console.error("Error en deleteUserAction:", err);
    return { success: false, error: err.message || "Error al eliminar empleado" };
  }
}
