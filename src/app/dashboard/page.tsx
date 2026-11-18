// ============================================================
// Módulo: Panel Principal (Dashboard)
// Responsable: Abraham
// ============================================================

export default async function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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

      <div className="bg-card border border-border rounded-2xl p-5">
        <h2 className="text-lg font-semibold mb-4">Actividad Reciente</h2>
      </div>
    </div>
  );
}
