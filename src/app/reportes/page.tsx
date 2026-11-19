// ============================================================
// Módulo: Reportes
// Responsable: Abraham
// Archivos relacionados: src/actions/reports.ts
// ============================================================

export default async function ReportesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Reportes</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-5 min-h-[300px]">
          <h2 className="font-semibold mb-4">Reporte de Ventas</h2>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 min-h-[300px]">
          <h2 className="font-semibold mb-4">Reporte de Reparaciones</h2>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 min-h-[200px] lg:col-span-2">
          <h2 className="font-semibold mb-4">Inventario en Alerta</h2>
        </div>
      </div>
    </div>
  );
}
