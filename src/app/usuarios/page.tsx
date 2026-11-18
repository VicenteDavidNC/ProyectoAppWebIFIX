// ============================================================
// Módulo: Empleados / Usuarios
// Responsable: Jonathan
// Archivos relacionados: src/actions/users.ts
// ============================================================

export default async function UsuariosPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Usuarios</h1>
        <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold">
          + Nuevo Empleado
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        {/* tabla de usuarios */}
      </div>
    </div>
  );
}
