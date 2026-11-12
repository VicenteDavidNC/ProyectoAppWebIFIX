"use server";

import { prisma } from "@/lib/prisma";

// TODO: Reporte de ventas por rango de fechas
export async function getSalesReport(branchId: number, from: Date, to: Date) {
  // TODO: retornar ventas en el rango con totales
  return [];
}

// TODO: Reporte de reparaciones por estado
export async function getRepairsReport(branchId: number) {
  // TODO: retornar reparaciones agrupadas por estado
  return [];
}

