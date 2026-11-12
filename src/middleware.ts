import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    // Aquí puedes agregar lógica adicional, ej. proteger rutas por rol
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

// Rutas protegidas (todo excepto login y api/auth)
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/reparaciones/:path*",
    "/inventario/:path*",
    "/ventas/:path*",
    "/usuarios/:path*",
    "/reportes/:path*",
    "/sucursales/:path*",
  ],
};

