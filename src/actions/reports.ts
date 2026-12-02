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

export interface BranchOption {
  id: number;
  name: string;
}

const EMPTY_SALES_SUMMARY: SalesReportSummary = {
  ventasFacturadas: 0,
  totalTransacciones: 0,
  costoAdquisicion: 0,
  articulosVendidos: 0,
  gananciaNeta: 0,
  margenPorcentaje: 0,
  ticketPromedio: 0,
};

// Parsea fechas YYYY-MM-DD en horario local evitando desfases por UTC
function parseDateBoundary(value: Date | string, endOfDay: boolean): Date | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const d = new Date(value);
    if (endOfDay) {
      d.setHours(23, 59, 59, 999);
    } else {
      d.setHours(0, 0, 0, 0);
    }
    return d;
  }

  const trimmed = String(value).trim();
  if (!trimmed) return null;

  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoDateMatch) {
    const year = Number(isoDateMatch[1]);
    const month = Number(isoDateMatch[2]) - 1;
    const day = Number(isoDateMatch[3]);
    return endOfDay
      ? new Date(year, month, day, 23, 59, 59, 999)
      : new Date(year, month, day, 0, 0, 0, 0);
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  if (endOfDay) {
    parsed.setHours(23, 59, 59, 999);
  } else {
    parsed.setHours(0, 0, 0, 0);
  }
  return parsed;
}

const MOCK_MOVEMENTS: MovementItem[] = [];

const MOCK_INVENTORY_ITEMS: InventoryReportItem[] = [];

// Obtener catálogo de sucursales para filtros
export async function getReportBranches(): Promise<BranchOption[]> {
  try {
    const hasBranchModel = typeof (prisma as unknown as { branch?: { findMany: unknown } }).branch?.findMany === "function";
    if (hasBranchModel) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const branches = await (prisma as any).branch.findMany({
        select: { id: true, name: true },
        orderBy: { id: "asc" },
      });
      if (branches && branches.length > 0) {
        return branches;
      }
    }
  } catch (error) {
    console.warn("getReportBranches: utilizando sucursales por defecto", error);
  }

  return [
    { id: 1, name: "Sucursal La Lija" },
    { id: 2, name: "Sucursal El Progreso" },
  ];
}

// Server Action para obtener el Reporte de Ventas (requiere filtrar rango de días)
export async function getSalesReport(
  branchId?: number | string,
  from?: Date | string,
  to?: Date | string
): Promise<{ items: SalesReportItem[]; summary: SalesReportSummary }> {
  // Solo generar reporte de ventas cuando se hayan filtrado los días
  if (!from || !to) {
    return {
      items: [],
      summary: EMPTY_SALES_SUMMARY,
    };
  }

  const startDate = parseDateBoundary(from, false);
  const endDate = parseDateBoundary(to, true);

  if (!startDate || !endDate || startDate > endDate) {
    return {
      items: [],
      summary: EMPTY_SALES_SUMMARY,
    };
  }

  try {
    const hasSaleModel = typeof (prisma as unknown as { sale?: { findMany: unknown } }).sale?.findMany === "function";

    if (hasSaleModel) {
      const where: Record<string, unknown> = {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      };

      if (branchId && branchId !== "todas" && branchId !== "all") {
        const numericBranchId = Number(branchId);
        if (!Number.isNaN(numericBranchId) && numericBranchId > 0) {
          where.branchId = numericBranchId;
        } else {
          where.branch = {
            name: { contains: String(branchId) },
          };
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sales = await (prisma as any).sale.findMany({
        where,
        include: {
          items: {
            include: { inventoryItem: true },
          },
          user: true,
          branch: true,
        },
        orderBy: { createdAt: "desc" },
      });

      if (!sales || sales.length === 0) {
        return {
          items: [],
          summary: EMPTY_SALES_SUMMARY,
        };
      }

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
  } catch (error) {
    console.warn("getSalesReport: error al consultar la base de datos", error);
  }

  return {
    items: [],
    summary: EMPTY_SALES_SUMMARY,
  };
}

// Server Action para obtener el Reporte de Reparaciones
export async function getRepairsReport(branchId?: number | string) {
  try {
    const hasRepairModel = typeof (prisma as unknown as { repair?: { findMany: unknown } }).repair?.findMany === "function";

    if (hasRepairModel) {
      const where: Record<string, unknown> = {};
      if (branchId && branchId !== "todas" && branchId !== "all") {
        const numericBranchId = Number(branchId);
        if (!Number.isNaN(numericBranchId) && numericBranchId > 0) {
          where.branchId = numericBranchId;
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const repairs = await (prisma as any).repair.findMany({
        where,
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
    const hasRepair = typeof (prisma as unknown as { repair?: { count: unknown } }).repair?.count === "function";
    const hasSale = typeof (prisma as unknown as { sale?: { aggregate: unknown } }).sale?.aggregate === "function";

    if (hasRepair && hasSale) {
      const whereBranch: Record<string, unknown> = {};
      if (branchId && branchId !== "todas" && branchId !== "all") {
        const numericBranchId = Number(branchId);
        if (!Number.isNaN(numericBranchId) && numericBranchId > 0) {
          whereBranch.branchId = numericBranchId;
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const enTallerCount = await (prisma as any).repair.count({
        where: { ...whereBranch, status: { in: ["PENDING", "IN_PROGRESS", "WAITING_PARTS"] } },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const terminadosCount = await (prisma as any).repair.count({
        where: { ...whereBranch, status: "READY" },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const salesAgg = await (prisma as any).sale.aggregate({
        where: whereBranch,
        _sum: { total: true },
      });

      return {
        metrics: {
          corteFinanciero: {
            totalHoy: salesAgg._sum?.total || 0.0,
            vitrina: salesAgg._sum?.total || 0.0,
            vitrinaPorcentaje: salesAgg._sum?.total ? 100 : 0,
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
  try {
    const hasInventoryModel = typeof (prisma as unknown as { inventoryItem?: { findMany: unknown } }).inventoryItem?.findMany === "function";

    if (hasInventoryModel) {
      const where: Record<string, unknown> = {};
      if (branchId && branchId !== "todas" && branchId !== "all") {
        const numericBranchId = Number(branchId);
        if (!Number.isNaN(numericBranchId) && numericBranchId > 0) {
          where.branchId = numericBranchId;
        } else {
          where.branch = {
            name: { contains: String(branchId) },
          };
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dbItems = await (prisma as any).inventoryItem.findMany({
        where,
        include: { branch: true },
        orderBy: { name: "asc" },
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapped: InventoryReportItem[] = (dbItems || []).map((item: any) => {
        const estado: "OPTIMO" | "ALERTA" | "AGOTADO" =
          item.stock <= 0 ? "AGOTADO" : item.stock < 3 ? "ALERTA" : "OPTIMO";

        return {
          id: item.id,
          sku: item.sku || "S/N",
          producto: item.name,
          categoria: item.category || "Refacciones",
          sucursal: item.branch?.name || "Sucursal Principal",
          precioMenudeo: item.price,
          precioMayoreo: Number((item.price * 0.85).toFixed(2)),
          costo: item.cost,
          stock: item.stock,
          estado,
        };
      });

      const totalProductos = mapped.length;
      const stockCritico = mapped.filter((i) => i.estado === "ALERTA").length;
      const articulosAgotados = mapped.filter((i) => i.estado === "AGOTADO").length;
      const valorTotalInventario = mapped.reduce((acc, i) => acc + i.costo * i.stock, 0);

      return {
        items: mapped,
        summary: {
          totalProductos,
          stockCritico,
          articulosAgotados,
          valorTotalInventario,
        },
      };
    }
  } catch (error) {
    console.warn("getInventoryReport: utilizando datos de fallback", error);
  }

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
