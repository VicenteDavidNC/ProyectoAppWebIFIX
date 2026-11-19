// ============================================================
// Módulo: Empleados / Usuarios (CU-08 Gestión de Personal)
// Responsable: Jonathan
// Archivos relacionados: src/actions/users.ts
// ============================================================

import { getUsers, getBranches } from "@/actions/users";
import { EmployeesClient } from "@/components/usuarios/EmployeesClient";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const [employees, branches] = await Promise.all([
    getUsers(),
    getBranches(),
  ]);

  return (
    <div className="max-w-7xl mx-auto py-2">
      <EmployeesClient initialEmployees={employees} branches={branches} />
    </div>
  );
}
