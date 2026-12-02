"use client";

// ============================================================
// Componente de Cliente: Reportes de Sucursal
// Responsable: Abraham Lopez Carpio
// ============================================================

import { useState, useTransition } from "react";
import {
  DollarSign,
  Package,
  Calendar,
  SlidersHorizontal,
  Download,
  FileText,
  TrendingUp,
  Percent,
  ShoppingBag,
  Building2,
  Printer,
  X,
  AlertTriangle,
} from "lucide-react";
import {
  SalesReportItem,
  SalesReportSummary,
  InventoryReportItem,
  BranchOption,
  getSalesReport,
  getInventoryReport,
} from "@/actions/reports";

interface ReportesClientProps {
  initialSales: {
    items: SalesReportItem[];
    summary: SalesReportSummary;
  };
  initialInventory: {
    items: InventoryReportItem[];
    summary: {
      totalProductos: number;
      stockCritico: number;
      articulosAgotados: number;
      valorTotalInventario: number;
    };
  };
  branches: BranchOption[];
}

export default function ReportesClient({
  initialSales,
  initialInventory,
  branches,
}: ReportesClientProps) {
  const [activeTab, setActiveTab] = useState<"ventas" | "inventario">("ventas");

  // Filtros de formulario (fechas vacías hasta que el usuario filtre los días)
  const [selectedBranch, setSelectedBranch] = useState("todas");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [hasFilteredSales, setHasFilteredSales] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);

  // Estados de datos
  const [salesData, setSalesData] = useState(initialSales);
  const [inventoryData, setInventoryData] = useState(initialInventory);
  const [isPending, startTransition] = useTransition();

  // Modal de Ticket
  const [selectedTicket, setSelectedTicket] = useState<SalesReportItem | null>(null);

  // Manejador para generar reporte con filtros
  const handleGenerateReport = () => {
    if (activeTab === "ventas") {
      if (!startDate || !endDate) {
        setDateError("Selecciona la Fecha Inicio y la Fecha Fin para generar el reporte de ventas.");
        return;
      }
      if (startDate > endDate) {
        setDateError("La Fecha Inicio no puede ser mayor que la Fecha Fin.");
        return;
      }
      setDateError(null);
    }

    startTransition(async () => {
      if (activeTab === "ventas") {
        const res = await getSalesReport(selectedBranch, startDate, endDate);
        setSalesData(res);
        setHasFilteredSales(true);
      } else {
        const res = await getInventoryReport(selectedBranch);
        setInventoryData(res);
      }
    });
  };

  const handleClearSalesFilter = () => {
    setStartDate("");
    setEndDate("");
    setDateError(null);
    setHasFilteredSales(false);
    setSalesData(initialSales);
  };

  // Exportar a CSV para Excel (con BOM UTF-8)
  const handleExportCSV = () => {
    let csvContent = "\uFEFF"; // BOM UTF-8

    if (activeTab === "ventas") {
      csvContent += "Folio,Fecha,Sucursal,Vendedor,Articulos Vendidos,Total,Costo,Ganancia\n";
      salesData.items.forEach((item) => {
        csvContent += `"${item.folio}","${item.fecha}","${item.sucursal}","${item.vendedor}","${item.descripcion}",${item.total},${item.costo},${item.ganancia}\n`;
      });
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Reporte_Ventas_${selectedBranch}_${startDate}_a_${endDate}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      csvContent += "SKU,Producto,Categoria,Sucursal,Stock,Precio Menudeo,Precio Mayoreo,Costo,Estado\n";
      inventoryData.items.forEach((item) => {
        csvContent += `"${item.sku}","${item.producto}","${item.categoria}","${item.sucursal}",${item.stock},${item.precioMenudeo},${item.precioMayoreo},${item.costo},"${item.estado}"\n`;
      });
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Reporte_Inventario_${selectedBranch}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Reportes de Sucursal</h1>
        <p className="text-sm text-foreground/60 mt-1">
          Análisis financiero, histórico de cortes de caja y movimientos de inventario
        </p>
      </div>

      {/* Selector de Pestañas (Ventas / Inventario) */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab("ventas")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "ventas"
              ? "bg-primary text-white shadow-md shadow-primary/20"
              : "bg-card border border-border text-foreground/70 hover:bg-foreground/5"
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Ventas
        </button>
        <button
          onClick={() => setActiveTab("inventario")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "inventario"
              ? "bg-primary text-white shadow-md shadow-primary/20"
              : "bg-card border border-border text-foreground/70 hover:bg-foreground/5"
          }`}
        >
          <Package className="w-4 h-4" />
          Inventario
        </button>
      </div>

      {/* Tarjeta: Parámetros del Reporte */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-xs font-bold text-foreground uppercase tracking-wider">
          <SlidersHorizontal className="w-4 h-4 text-primary" />
          Parámetros del Reporte
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          {/* Sucursal */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-foreground/60 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-foreground/40" />
              Sucursal
            </label>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="todas">Todas las Sucursales</option>
              {branches.map((branch) => (
                <option key={branch.id} value={String(branch.id)}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>

          {/* Fecha Inicio */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-foreground/60 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-foreground/40" />
              Fecha Inicio
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (dateError) setDateError(null);
              }}
              className="w-full px-3 py-2 rounded-xl text-xs bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {/* Fecha Fin */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-foreground/60 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-foreground/40" />
              Fecha Fin
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                if (dateError) setDateError(null);
              }}
              className="w-full px-3 py-2 rounded-xl text-xs bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {/* Botón Generar Reporte */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerateReport}
              disabled={isPending}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary-hover active:scale-[0.99] transition-all shadow-sm disabled:opacity-60"
            >
              <FileText className="w-4 h-4" />
              {isPending ? "Generando..." : "Generar Reporte"}
            </button>
            {activeTab === "ventas" && (hasFilteredSales || startDate || endDate) && (
              <button
                type="button"
                onClick={handleClearSalesFilter}
                title="Limpiar fechas"
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-border text-foreground/70 hover:bg-foreground/5 transition-colors"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {activeTab === "ventas" && dateError && (
          <p className="mt-3 text-xs font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            {dateError}
          </p>
        )}
      </div>

      {/* Contenido según la Pestaña Activa */}
      {activeTab === "ventas" ? (
        <>
          {/* Métricas / KPIs de Ventas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Ventas Facturadas */}
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
                  Ventas Facturadas
                </p>
                <p className="text-2xl font-extrabold text-foreground mt-1">
                  ${salesData.summary.ventasFacturadas.toFixed(2)}
                </p>
                <p className="text-[10px] text-foreground/50 tracking-wider uppercase mt-1">
                  {salesData.summary.totalTransacciones} Transacciones
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
                <DollarSign className="w-5 h-5 font-bold" />
              </div>
            </div>

            {/* Card 2: Costo de Adquisición */}
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
                  Costo de Adquisición
                </p>
                <p className="text-2xl font-extrabold text-foreground mt-1">
                  ${salesData.summary.costoAdquisicion.toFixed(2)}
                </p>
                <p className="text-[10px] text-foreground/50 tracking-wider uppercase mt-1">
                  {salesData.summary.articulosVendidos} Artículos Vendidos
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center text-blue-600">
                <ShoppingBag className="w-5 h-5" />
              </div>
            </div>

            {/* Card 3: Ganancia Neta */}
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
                  Ganancia Neta
                </p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                  ${salesData.summary.gananciaNeta.toFixed(2)}
                </p>
                <p className="text-[10px] text-foreground/50 tracking-wider uppercase mt-1">
                  Margen de {salesData.summary.margenPorcentaje}%
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            {/* Card 4: Ticket Promedio */}
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
                  Ticket Promedio
                </p>
                <p className="text-2xl font-extrabold text-foreground mt-1">
                  ${salesData.summary.ticketPromedio.toFixed(2)}
                </p>
                <p className="text-[10px] text-foreground/50 tracking-wider uppercase mt-1">
                  Por Transacción
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 flex items-center justify-center text-purple-600">
                <Percent className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Tabla de Resultados de Ventas */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-border">
              <div>
                <h2 className="text-lg font-bold text-foreground">Resultados de Ventas</h2>
                <p className="text-xs text-foreground/60 mt-0.5">
                  Detalle desglosado por transacción para la sucursal seleccionada
                </p>
              </div>
              <button
                onClick={handleExportCSV}
                disabled={salesData.items.length === 0}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-sm transition-all active:scale-[0.98]"
              >
                <Download className="w-3.5 h-3.5" />
                EXPORTAR CSV
              </button>
            </div>

            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border text-[11px] font-semibold text-foreground/50 uppercase tracking-wider">
                    <th className="py-3 px-4">Folio</th>
                    <th className="py-3 px-4">Fecha</th>
                    <th className="py-3 px-4">Sucursal</th>
                    <th className="py-3 px-4">Vendedor</th>
                    <th className="py-3 px-4">Refacciones / Artículos Vendidos</th>
                    <th className="py-3 px-4 text-right">Total ($)</th>
                    <th className="py-3 px-4 text-right">Costo ($)</th>
                    <th className="py-3 px-4 text-right">Ganancia ($)</th>
                    <th className="py-3 px-4 text-center">Ticket</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {salesData.items.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-12 text-foreground/50">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <FileText className="w-8 h-8 text-foreground/20" />
                          <p className="font-semibold text-xs text-foreground/70">
                            {hasFilteredSales
                              ? `No se encontraron ventas registradas del ${startDate} al ${endDate}`
                              : "Filtra los días para generar el reporte de ventas"}
                          </p>
                          <p className="text-[11px] text-foreground/40">
                            {hasFilteredSales
                              ? "Prueba con otro rango de fechas o selecciona otra sucursal."
                              : "Selecciona la Fecha Inicio y Fecha Fin y presiona Generar Reporte."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    salesData.items.map((sale) => (
                      <tr key={sale.folio} className="hover:bg-foreground/[0.02] transition-colors">
                        <td className="py-3.5 px-4 font-bold text-foreground">{sale.folio}</td>
                        <td className="py-3.5 px-4 text-foreground/70 whitespace-nowrap">{sale.fecha}</td>
                        <td className="py-3.5 px-4 text-foreground/70 whitespace-nowrap">{sale.sucursal}</td>
                        <td className="py-3.5 px-4 text-foreground/80 font-medium">{sale.vendedor}</td>
                        <td className="py-3.5 px-4">
                          <div className="text-[11px] text-foreground/50 font-medium">
                            {sale.cantidadTotal} pz en total
                          </div>
                          <div className="text-foreground/90 font-medium">{sale.descripcion}</div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-foreground">
                          ${sale.total.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-right text-foreground/60">
                          ${sale.costo.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-emerald-600">
                          ${sale.ganancia.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => setSelectedTicket(sale)}
                            className="p-1.5 rounded-lg hover:bg-foreground/5 text-foreground/60 hover:text-primary transition-colors"
                            title="Ver ticket de venta"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Métricas de Inventario */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
                  Total Artículos
                </p>
                <p className="text-2xl font-extrabold text-foreground mt-1">
                  {inventoryData.summary.totalProductos}
                </p>
                <p className="text-[10px] text-foreground/50 tracking-wider uppercase mt-1">
                  En catálogo activo
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center text-blue-600">
                <Package className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
                  Stock Crítico
                </p>
                <p className="text-2xl font-extrabold text-amber-600 mt-1">
                  {inventoryData.summary.stockCritico}
                </p>
                <p className="text-[10px] text-foreground/50 tracking-wider uppercase mt-1">
                  Menor a 3 unidades
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
                  Artículos Agotados
                </p>
                <p className="text-2xl font-extrabold text-red-500 mt-1">
                  {inventoryData.summary.articulosAgotados}
                </p>
                <p className="text-[10px] text-foreground/50 tracking-wider uppercase mt-1">
                  Sin existencias
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 flex items-center justify-center text-red-500">
                <Package className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
                  Valuación Total
                </p>
                <p className="text-2xl font-extrabold text-foreground mt-1">
                  ${inventoryData.summary.valorTotalInventario.toFixed(2)}
                </p>
                <p className="text-[10px] text-foreground/50 tracking-wider uppercase mt-1">
                  Costo de almacén
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Tabla de Resultados de Inventario */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-border">
              <div>
                <h2 className="text-lg font-bold text-foreground">Inventario en Alerta y Catálogo</h2>
                <p className="text-xs text-foreground/60 mt-0.5">
                  Existencias y costos por producto
                </p>
              </div>
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all active:scale-[0.98]"
              >
                <Download className="w-3.5 h-3.5" />
                EXPORTAR CSV
              </button>
            </div>

            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border text-[11px] font-semibold text-foreground/50 uppercase tracking-wider">
                    <th className="py-3 px-4">SKU</th>
                    <th className="py-3 px-4">Producto</th>
                    <th className="py-3 px-4">Sucursal</th>
                    <th className="py-3 px-4 text-center">Stock</th>
                    <th className="py-3 px-4 text-right">Precio Menudeo</th>
                    <th className="py-3 px-4 text-right">Precio Mayoreo</th>
                    <th className="py-3 px-4 text-right">Costo</th>
                    <th className="py-3 px-4 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {inventoryData.items.map((item) => (
                    <tr key={item.id} className="hover:bg-foreground/[0.02] transition-colors">
                      <td className="py-3 px-4 font-mono text-foreground/80">{item.sku}</td>
                      <td className="py-3 px-4 font-medium text-foreground">{item.producto}</td>
                      <td className="py-3 px-4 text-foreground/70">{item.sucursal}</td>
                      <td className="py-3 px-4 text-center font-bold">{item.stock} pz</td>
                      <td className="py-3 px-4 text-right font-medium">${item.precioMenudeo.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right text-foreground/60">${item.precioMayoreo.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right text-foreground/60">${item.costo.toFixed(2)}</td>
                      <td className="py-3 px-4 text-center">
                        {item.estado === "OPTIMO" && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            ÓPTIMO
                          </span>
                        )}
                        {item.estado === "ALERTA" && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            STOCK BAJO
                          </span>
                        )}
                        {item.estado === "AGOTADO" && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300">
                            AGOTADO
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Modal de Ticket de Venta */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Ticket de Venta Oficial
              </span>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-foreground/40 hover:text-foreground text-sm font-semibold p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center py-2 space-y-1">
              <div className="text-xl font-black text-primary">SistemaIFIX</div>
              <p className="text-xs text-foreground/60">{selectedTicket.sucursal}</p>
              <p className="text-[11px] font-mono text-foreground/40">Folio: {selectedTicket.folio}</p>
              <p className="text-[11px] text-foreground/50">{selectedTicket.fecha}</p>
            </div>

            <div className="border-t border-b border-dashed border-border py-3 space-y-2 text-xs">
              <div className="flex justify-between font-semibold text-foreground/70 text-[11px]">
                <span>CANT / DESCRIPCIÓN</span>
                <span>TOTAL</span>
              </div>
              {selectedTicket.detalles.map((d, idx) => (
                <div key={idx} className="flex justify-between text-foreground">
                  <div>
                    <p className="font-medium">{d.cantidad}x {d.nombre}</p>
                    <p className="text-[10px] text-foreground/50 font-mono">SKU: {d.sku}</p>
                  </div>
                  <span className="font-semibold">${(d.cantidad * d.precioUnitario).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-foreground/70">
                <span>Vendedor:</span>
                <span className="font-medium text-foreground">{selectedTicket.vendedor}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-border">
                <span>TOTAL PAGADO:</span>
                <span className="text-emerald-600">${selectedTicket.total.toFixed(2)} MXN</span>
              </div>
            </div>

            <div className="pt-3 flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-border text-foreground hover:bg-foreground/5 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir
              </button>
              <button
                onClick={() => setSelectedTicket(null)}
                className="flex-1 px-3 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary-hover transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
