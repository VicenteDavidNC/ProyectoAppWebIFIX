"use server";

// ============================================================
// Server Actions: Reportes y Métricas del SistemaIFIX
// Responsable: Abraham Lopez Carpio
// ============================================================

import { prisma } from "@/lib/prisma";

export interface SalesReportItem {
  folio: string;
  fecha: string;
  sucursal: string;
  vendedor: string;
  descripcion: string;
  cantidadTotal: number;
  total: number;
  costo: number;
  ganancia: number;
  detalles: Array<{
    nombre: string;
    sku: string;
    cantidad: number;
    precioUnitario: number;
  }>;
}

export interface SalesReportSummary {
  ventasFacturadas: number;
  totalTransacciones: number;
  costoAdquisicion: number;
  articulosVendidos: number;
  gananciaNeta: number;
  margenPorcentaje: number;
  ticketPromedio: number;
}

export interface InventoryReportItem {
  id: number;
  sku: string;
  producto: string;
  categoria: string;
  sucursal: string;
  precioMenudeo: number;
  precioMayoreo: number;
  costo: number;
  stock: number;
  estado: "OPTIMO" | "ALERTA" | "AGOTADO";
}

export interface DashboardMetricData {
  corteFinanciero: {
    totalHoy: number;
    vitrina: number;
    vitrinaPorcentaje: number;
    anticipos: number;
    anticiposPorcentaje: number;
  };
  enTaller: number;
  terminados: number;
  pedidosMayoreo?: number;
}

export interface MovementItem {
  id: string;
  categoria: "Taller" | "Venta";
  folio: string;
  detalle: string;
  cliente: string;
  hora: string;
  monto: number;
  tipoMonto: "ANTICIPO" | "VENTA TOTAL" | "PAGO FINAL";
  estado?: string;
}

// Datos de demostración y fallback cuando la BD aún no tiene registros o no está conectada
const MOCK_SALES_ITEMS: SalesReportItem[] = [];

const MOCK_MOVEMENTS: MovementItem[] = [];

const MOCK_INVENTORY_ITEMS: InventoryReportItem[] = [
  {
    id: 1,
    sku: "0049-00",
    producto: "Pantalla iPhone 11 GX Incell",
    categoria: "Refacciones",
    sucursal: "Sucursal La Lija",
    precioMenudeo: 999.0,
    precioMayoreo: 850.0,
    costo: 520.0,
    stock: 2,
    estado: "ALERTA",
  },
  {
    id: 2,
    sku: "MOTO-G60-01",
    producto: "Pantalla Motorola G60/G60S/G51 5G Original",
    categoria: "Refacciones",
    sucursal: "Sucursal La Lija",
    precioMenudeo: 950.0,
    precioMayoreo: 820.0,
    costo: 490.0,
    stock: 9,
    estado: "OPTIMO",
  },
  {
    id: 3,
    sku: "MOTO-G54-02",
    producto: "Pantalla Motorola G14/G54 Original",
    categoria: "Refacciones",
    sucursal: "Sucursal La Lija",
    precioMenudeo: 890.0,
    precioMayoreo: 760.0,
    costo: 430.0,
    stock: 1,
    estado: "ALERTA",
  },
  {
    id: 4,
    sku: "SAM-A54-OLED",
    producto: "Pantalla Samsung A54 5G OLED Original",
    categoria: "Refacciones",
    sucursal: "Sucursal La Lija",
    precioMenudeo: 1450.0,
    precioMayoreo: 1280.0,
    costo: 850.0,
    stock: 0,
    estado: "AGOTADO",
  },
  {
    id: 5,
    sku: "BAT-IP13-ORI",
    producto: "Batería Apple iPhone 13 3227mAh",
    categoria: "Refacciones",
    sucursal: "Sucursal La Lija",
    precioMenudeo: 850.0,
    precioMayoreo: 700.0,
    costo: 390.0,
    stock: 12,
    estado: "OPTIMO",
  },
];

// Server Action para obtener el Reporte de Ventas
export async function getSalesReport(
  branchId?: number | string,
  from?: Date | string,
  to?: Date | string
): Promise<{ items: SalesReportItem[]; summary: SalesReportSummary }> {
  try {
    // Si prisma y el modelo Sale existen y tienen conexión
    const hasSaleModel = typeof (prisma as unknown as { sale?: { findMany: unknown } }).sale?.findMany === "function";

    if (hasSaleModel) {
      // Consulta a la BD si está disponible
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sales = await (prisma as any).sale.findMany({
        include: {
          items: {
            include: { inventoryItem: true },
          },
          user: true,
          branch: true,
        },
        orderBy: { createdAt: "desc" },
      });

      if (sales && sales.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mappedItems: SalesReportItem[] = sales.map((s: any) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const desc = s.items.map((i: any) => `${i.quantity}x ${i.inventoryItem?.name || "Artículo"}`).join(", ");
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const costoTotal = s.items.reduce((acc: number, item: any) => acc + (item.inventoryItem?.cost || 0) * item.quantity, 0);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const totalPiezas = s.items.reduce((acc: number, item: any) => acc + item.quantity, 0);

          return {
            folio: `#${String(s.id).padStart(4, "0")}`,
            fecha: new Date(s.createdAt).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" }),
            sucursal: s.branch?.name || "Sucursal Principal",
            vendedor: s.user?.name || "Empleado",
            descripcion: desc,
            cantidadTotal: totalPiezas,
            total: s.total,
            costo: costoTotal,
            ganancia: s.total - costoTotal,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            detalles: s.items.map((i: any) => ({
              nombre: i.inventoryItem?.name || "Refacción",
              sku: i.inventoryItem?.sku || "N/A",
              cantidad: i.quantity,
              precioUnitario: i.unitPrice,
            })),
          };
        });

        const totalVentas = mappedItems.reduce((acc, i) => acc + i.total, 0);
        const totalCosto = mappedItems.reduce((acc, i) => acc + i.costo, 0);
        const articulosVendidos = mappedItems.reduce((acc, i) => acc + i.cantidadTotal, 0);
        const gananciaNeta = totalVentas - totalCosto;
        const margen = totalVentas > 0 ? (gananciaNeta / totalVentas) * 100 : 0;
        const ticketPromedio = mappedItems.length > 0 ? totalVentas / mappedItems.length : 0;

        return {
          items: mappedItems,
          summary: {
            ventasFacturadas: totalVentas,
            totalTransacciones: mappedItems.length,
            costoAdquisicion: totalCosto,
            articulosVendidos,
            gananciaNeta,
            margenPorcentaje: Number(margen.toFixed(1)),
            ticketPromedio: Number(ticketPromedio.toFixed(2)),
          },
        };
      }
    }
  } catch (error) {
    console.warn("getSalesReport: utilizando datos de fallback", error);
  }

  // Fallback con datos exactos que coinciden con los prototipos del PDF
  let filteredItems = [...MOCK_SALES_ITEMS];
  if (branchId && branchId !== "todas" && branchId !== "all") {
    filteredItems = filteredItems.filter((i) => i.sucursal.toLowerCase().includes(String(branchId).toLowerCase()));
  }

  const totalVentas = filteredItems.reduce((acc, i) => acc + i.total, 0);
  const totalCosto = filteredItems.reduce((acc, i) => acc + i.costo, 0);
  const articulosVendidos = filteredItems.reduce((acc, i) => acc + i.cantidadTotal, 0);
  const gananciaNeta = totalVentas - totalCosto;
  const margen = totalVentas > 0 ? (gananciaNeta / totalVentas) * 100 : 0;
  const ticketPromedio = filteredItems.length > 0 ? totalVentas / filteredItems.length : 0;

  return {
    items: filteredItems,
    summary: {
      ventasFacturadas: totalVentas,
      totalTransacciones: filteredItems.length,
      costoAdquisicion: totalCosto,
      articulosVendidos,
      gananciaNeta,
      margenPorcentaje: Number(margen.toFixed(1)),
      ticketPromedio: Number(ticketPromedio.toFixed(2)),
    },
  };
}

// Server Action para obtener el Reporte de Reparaciones
export async function getRepairsReport(branchId?: number | string) {
  try {
    const hasRepairModel = typeof (prisma as unknown as { repair?: { findMany: unknown } }).repair?.findMany === "function";

    if (hasRepairModel) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const repairs = await (prisma as any).repair.findMany({
        include: { branch: true, technician: true },
        orderBy: { createdAt: "desc" },
      });

      if (repairs && repairs.length > 0) {
        return repairs;
      }
    }
  } catch (error) {
    console.warn("getRepairsReport: utilizando datos de fallback", error);
  }

  return [];
}

// Server Action para obtener los datos del Panel Principal (Dashboard)
export async function getDashboardData(branchId?: number | string): Promise<{
  metrics: DashboardMetricData;
  movements: MovementItem[];
  userBranch: { usuario: string; sucursal: string };
}> {
  try {
    // Intentar leer métricas de la base de datos si existen
    const hasRepair = typeof (prisma as unknown as { repair?: { count: unknown } }).repair?.count === "function";
    const hasSale = typeof (prisma as unknown as { sale?: { aggregate: unknown } }).sale?.aggregate === "function";

    if (hasRepair && hasSale) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const enTallerCount = await (prisma as any).repair.count({
        where: { status: { in: ["PENDING", "IN_PROGRESS", "WAITING_PARTS"] } },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const terminadosCount = await (prisma as any).repair.count({
        where: { status: "READY" },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const salesAgg = await (prisma as any).sale.aggregate({
        _sum: { total: true },
      });

      return {
        metrics: {
          corteFinanciero: {
            totalHoy: salesAgg._sum?.total || 0.0,
            vitrina: salesAgg._sum?.total || 0.0,
            vitrinaPorcentaje: 100,
            anticipos: 0.0,
            anticiposPorcentaje: 0,
          },
          enTaller: enTallerCount,
          terminados: terminadosCount,
          pedidosMayoreo: 0,
        },
        movements: MOCK_MOVEMENTS,
        userBranch: {
          usuario: "Vicente Nájera",
          sucursal: "Sucursal La Lija",
        },
      };
    }
  } catch (error) {
    console.warn("getDashboardData: utilizando datos de fallback", error);
  }

  // Fallback en ceros para inicio limpio de entrega
  return {
    metrics: {
      corteFinanciero: {
        totalHoy: 0.0,
        vitrina: 0.0,
        vitrinaPorcentaje: 0,
        anticipos: 0.0,
        anticiposPorcentaje: 0,
      },
      enTaller: 0,
      terminados: 0,
      pedidosMayoreo: 0,
    },
    movements: MOCK_MOVEMENTS,
    userBranch: {
      usuario: "Vicente Nájera",
      sucursal: "Sucursal La Lija",
    },
  };
}

// Server Action para obtener el Reporte de Inventario
export async function getInventoryReport(branchId?: number | string): Promise<{
  items: InventoryReportItem[];
  summary: {
    totalProductos: number;
    stockCritico: number;
    articulosAgotados: number;
    valorTotalInventario: number;
  };
}> {
  let items = [...MOCK_INVENTORY_ITEMS];
  if (branchId && branchId !== "todas" && branchId !== "all") {
    items = items.filter((i) => i.sucursal.toLowerCase().includes(String(branchId).toLowerCase()));
  }

  const totalProductos = items.length;
  const stockCritico = items.filter((i) => i.estado === "ALERTA").length;
  const articulosAgotados = items.filter((i) => i.estado === "AGOTADO").length;
  const valorTotalInventario = items.reduce((acc, i) => acc + i.costo * i.stock, 0);

  return {
    items,
    summary: {
      totalProductos,
      stockCritico,
      articulosAgotados,
      valorTotalInventario,
    },
  };
}
