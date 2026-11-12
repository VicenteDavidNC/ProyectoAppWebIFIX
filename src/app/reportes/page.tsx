// ================================================================
// 📈 MÓDULO: REPORTES
// Responsable: [Nombre compañero]
// ================================================================
//
// QUÉ HAY QUE HACER AQUÍ:
//   1. Reporte de Ventas:
//      - Selector de rango de fechas (desde / hasta)
//      - Total vendido, número de ventas, ticket promedio
//      - Lista detallada de ventas en el rango
//      - Botón "Exportar a PDF o CSV" (opcional)
//
//   2. Reporte de Reparaciones:
//      - Reparaciones por estado (gráfica de dona o barras)
//      - Tiempo promedio de reparación
//      - Técnico con más reparaciones completadas
//
//   3. Reporte de Inventario:
//      - Artículos con stock bajo (< 5 unidades)
//      - Artículos más vendidos
//
// ACTIONS YA DEFINIDAS (completar lógica interna):
//   - getSalesReport(branchId, from, to)
//   - getRepairsReport(branchId)
//
// ================================================================

export default async function ReportesPage() {
  // TODO: const salesReport = await getSalesReport(branchId, from, to);
  // TODO: const repairsReport = await getRepairsReport(branchId);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Reportes</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* TODO: Reporte de Ventas */}
        <div className="bg-card border border-border rounded-2xl p-5 min-h-[300px]">
          <h2 className="font-semibold mb-4">Reporte de Ventas</h2>
          <p className="text-foreground/40 text-sm">[ Selector de fechas + tabla de ventas aquí ]</p>
        </div>

        {/* TODO: Reporte de Reparaciones */}
        <div className="bg-card border border-border rounded-2xl p-5 min-h-[300px]">
          <h2 className="font-semibold mb-4">Reporte de Reparaciones</h2>
          <p className="text-foreground/40 text-sm">[ Gráfica / tabla de reparaciones aquí ]</p>
        </div>

        {/* TODO: Reporte de Inventario */}
        <div className="bg-card border border-border rounded-2xl p-5 min-h-[200px] lg:col-span-2">
          <h2 className="font-semibold mb-4">Inventario en Alerta</h2>
          <p className="text-foreground/40 text-sm">[ Artículos con stock bajo aquí ]</p>
        </div>
      </div>
    </div>
  );
}
