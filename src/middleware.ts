import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware() {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

// Rutas protegidas (todo excepto /login, /portal y /api/auth)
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
