// ================================================================
// 👥 MÓDULO: USUARIOS / EMPLEADOS
// Responsable: [Nombre compañero]
// ================================================================
//
// QUÉ HAY QUE HACER AQUÍ:
//   1. Lista de usuarios con:
//      - Nombre, Email, Rol (ADMIN / TECHNICIAN / RECEPTIONIST), Sucursal, Fecha registro
//
//   2. Botón "Nuevo Empleado" → modal/formulario:
//      - Nombre, Email, Contraseña, Rol, Sucursal(es)
//
//   3. Acciones por usuario:
//      - Editar (nombre, rol, sucursal)
//      - Eliminar (solo ADMIN, no puede eliminarse a sí mismo)
//
// NOTAS:
//   - Solo el ADMIN puede ver y gestionar esta página
//   - Proteger la ruta verificando el rol en el servidor:
//       const session = await getServerSession(authOptions)
//       if (session?.user?.role !== "ADMIN") redirect("/dashboard")
//
// ACTIONS YA DEFINIDAS (completar lógica interna):
//   - getUsers()
//   - createUserAction(formData)
//   - updateUserAction(id, formData)
//   - deleteUserAction(id)
//
// ================================================================

export default async function UsuariosPage() {
  // TODO: Verificar que el usuario sea ADMIN
  // TODO: const users = await getUsers();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Usuarios</h1>
        {/* TODO: Botón "Nuevo Empleado" */}
        <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold">
          + Nuevo Empleado
        </button>
      </div>

      {/* TODO: Tabla de usuarios */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <p className="text-foreground/40 text-sm">[ Tabla de usuarios / empleados aquí ]</p>
      </div>

      {/* TODO: Modal de nuevo/editar empleado */}
    </div>
  );
}
