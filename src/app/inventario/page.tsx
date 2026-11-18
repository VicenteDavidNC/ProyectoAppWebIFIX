// ============================================================
// Módulo: Inventario & Refacciones
// Responsable: Camila
// Archivos relacionados: src/actions/inventory.ts
// ============================================================

export default async function InventarioPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Inventario</h1>
        <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold">
          + Nuevo Artículo
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        {/* tabla de inventario */}
      </div>
    </div>
  );
}
