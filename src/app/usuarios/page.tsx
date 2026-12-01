// ============================================================
// Módulo: Empleados / Usuarios (CU-08 Gestión de Personal)
// Responsable: Jonathan
// Archivos relacionados: src/actions/users.ts
// ============================================================

import { getUsers, getBranches } from "@/actions/users";
import { EmployeesClient } from "@/components/usuarios/EmployeesClient";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const sessionUserId = parseInt((session.user as { id?: string })?.id || "0", 10);
  const dbUser = sessionUserId
    ? await prisma.user.findUnique({ where: { id: sessionUserId }, select: { role: true } })
    : session.user.email
    ? await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true } })
    : null;

  const effectiveRole = dbUser?.role || (session.user as { role?: string }).role;
  const isAdmin = effectiveRole === "ADMIN";

  const [employees, branches] = await Promise.all([
    getUsers(),
    getBranches(),
  ]);

  return (
    <div className="max-w-7xl mx-auto py-2">
      <EmployeesClient
        initialEmployees={employees}
        branches={branches}
        isAdmin={isAdmin}
      />
    </div>
  );
}
