// ================================================================
// 🔧 MÓDULO: REPARACIONES
// Responsable: [Nombre compañero]
// ================================================================
//
// QUÉ HAY QUE HACER AQUÍ:
//   1. Tabla de reparaciones con columnas:
//      - # Ticket, Cliente, Dispositivo, Técnico, Estado, Fecha entrada
//
//   2. Filtros:
//      - Por estado (PENDING, IN_PROGRESS, WAITING_PARTS, READY, DELIVERED, CANCELLED)
//      - Búsqueda por nombre de cliente o # ticket
//
//   3. Botón "Nueva Reparación" → modal o formulario con:
//      - Datos del cliente (nombre, teléfono, email)
//      - Datos del dispositivo (marca, modelo, contraseña, condición)
//      - Descripción del problema
//      - Asignación de técnico
//
//   4. Acciones por fila:
//      - Ver detalle completo
//      - Cambiar estado (dropdown)
//      - Eliminar (solo ADMIN)
//
// CÓMO OBTENER LOS DATOS:
//   - Importar desde "@/actions/repairs"
//   - getRepairs(branchId) → lista de reparaciones
//   - createRepairAction(formData) → crear nueva
//   - updateRepairStatusAction(id, status) → cambiar estado
//
// MODELOS DE BD RELACIONADOS: Repair, User (técnico), Branch
//
// ================================================================

export default async function ReparacionesPage() {
  // TODO: const repairs = await getRepairs(branchId);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Reparaciones</h1>
        {/* TODO: Botón "Nueva Reparación" */}
        <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold">
          + Nueva Reparación
        </button>
      </div>

      {/* TODO: Filtros de búsqueda y estado */}

      {/* TODO: Tabla de reparaciones */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <p className="text-foreground/40 text-sm">[ Tabla de reparaciones aquí ]</p>
      </div>

      {/* TODO: Modal de nueva reparación / detalle */}
    </div>
  );
}
