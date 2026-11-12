// ================================================================
// 🛒 MÓDULO: VENTAS (POS — Punto de Venta)
// Responsable: [Nombre compañero]
// ================================================================
//
// QUÉ HAY QUE HACER AQUÍ:
//   1. POS (Punto de Venta):
//      - Buscar artículos del inventario por nombre o SKU
//      - Agregar artículos a un "carrito" con cantidad
//      - Mostrar subtotal, total y aplicar descuento (opcional)
//      - Botón "Registrar Venta" → guarda en BD y descuenta stock
//
//   2. Historial de ventas (pestaña o sección aparte):
//      - Lista de ventas del día con desglose de artículos
//      - Total recaudado del día
//
// NOTAS IMPORTANTES:
//   - El carrito es estado local del cliente (useState) — usar "use client"
//   - Al registrar venta, llamar a createSaleAction(formData) desde "@/actions/sales"
//   - La venta debe descontar stock del InventoryItem en la BD
//     (completar esa lógica dentro de createSaleAction)
//
// ACTIONS YA DEFINIDAS (completar lógica interna):
//   - createSaleAction(formData)   ← registra la venta
//   - getSales(branchId)           ← historial
//
// ================================================================

export default async function VentasPage() {
  // TODO: const sales = await getSales(branchId);  // para el historial

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Ventas</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* TODO: Panel POS — búsqueda + carrito */}
        <div className="bg-card border border-border rounded-2xl p-5 min-h-[400px]">
          <h2 className="font-semibold mb-4">Punto de Venta</h2>
          <p className="text-foreground/40 text-sm">[ Búsqueda de artículos y carrito aquí ]</p>
        </div>

        {/* TODO: Historial de ventas del día */}
        <div className="bg-card border border-border rounded-2xl p-5 min-h-[400px]">
          <h2 className="font-semibold mb-4">Ventas del Día</h2>
          <p className="text-foreground/40 text-sm">[ Historial de ventas aquí ]</p>
        </div>
      </div>
    </div>
  );
}
