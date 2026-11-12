// ================================================================
// 📊 MÓDULO: DASHBOARD
// Responsable: [Nombre compañero]
// ================================================================
//
// QUÉ HAY QUE HACER AQUÍ:
//   1. Tarjetas de resumen (KPIs):
//      - Total reparaciones del día / semana / mes
//      - Reparaciones pendientes, en proceso, listas
//      - Ventas del día (total $)
//      - Artículos con stock bajo
//
//   2. Tabla / lista de actividad reciente:
//      - Últimas reparaciones creadas
//      - Últimas ventas registradas
//
//   3. (Opcional) Gráfica de reparaciones por estado o ventas por día
//
// CÓMO OBTENER LOS DATOS:
//   - Importar `prisma` desde "@/lib/prisma"
//   - Este es un Server Component, puedes hacer queries directo aquí
//   - Ejemplo:
//       const repairs = await prisma.repair.findMany({ take: 10, orderBy: { createdAt: "desc" } })
//
// ================================================================

export default async function DashboardPage() {
  // TODO: Traer datos de la BD (reparaciones, ventas, stock bajo)
  // const repairs = await prisma.repair.findMany(...)
  // const sales = await prisma.sale.findMany(...)

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {/* TODO: Tarjetas KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Ejemplo de tarjeta — replicar con datos reales */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-sm text-foreground/50 mb-1">Reparaciones hoy</p>
          <p className="text-3xl font-bold">—</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-sm text-foreground/50 mb-1">Pendientes</p>
          <p className="text-3xl font-bold">—</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-sm text-foreground/50 mb-1">Ventas del día</p>
          <p className="text-3xl font-bold">—</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-sm text-foreground/50 mb-1">Stock bajo</p>
          <p className="text-3xl font-bold">—</p>
        </div>
      </div>

      {/* TODO: Tabla de actividad reciente */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h2 className="text-lg font-semibold mb-4">Actividad Reciente</h2>
        <p className="text-foreground/40 text-sm">[ Tabla de últimas reparaciones / ventas aquí ]</p>
      </div>
    </div>
  );
}
