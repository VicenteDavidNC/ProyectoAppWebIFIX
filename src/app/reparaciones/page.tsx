// ============================================================
// Módulo: Reparaciones (Taller Técnico)
// Responsable: Vicente
// Archivos relacionados: src/actions/repairs.ts
// ============================================================

export default async function ReparacionesPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Reparaciones</h1>
        <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold">
          + Nueva Reparación
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        {/* tabla de reparaciones */}
      </div>
    </div>
  );
}
