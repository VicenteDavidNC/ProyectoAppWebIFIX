// ============================================================
// Módulo: Caja de Ventas (Punto de Venta / POS)
// Responsable: Vicente
// Archivos relacionados: src/actions/sales.ts
// ============================================================

export default async function VentasPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Ventas</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-5 min-h-[400px]">
          <h2 className="font-semibold mb-4">Punto de Venta</h2>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 min-h-[400px]">
          <h2 className="font-semibold mb-4">Ventas del Día</h2>
        </div>
      </div>
    </div>
  );
}
