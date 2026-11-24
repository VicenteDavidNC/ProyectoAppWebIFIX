import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ============================================================
// Middleware de Autenticación
// Nota: Temporalmente deshabilitada la redirección obligatoria a login
// para permitir trabajar en Dashboard y Reportes de forma independiente.
// ============================================================

export function middleware(req: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/reportes/:path*",
  ],
};
