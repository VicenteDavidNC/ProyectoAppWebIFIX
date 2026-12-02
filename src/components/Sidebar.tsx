"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wrench,
  Package,
  ShoppingCart,
  Users,
  BarChart2,
  LogOut,
  User,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { clsx } from "clsx";

const navItems = [
  { href: "/dashboard",    label: "Panel Principal", icon: LayoutDashboard },
  { href: "/ventas",       label: "Caja de Ventas",  icon: ShoppingCart },
  { href: "/reparaciones", label: "Reparaciones",    icon: Wrench },
  { href: "/inventario",   label: "Inventario",      icon: Package },
  { href: "/reportes",     label: "Reportes",        icon: BarChart2 },
  { href: "/usuarios",     label: "Empleados",       icon: Users },
];

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  TECHNICIAN: "Técnico",
  RECEPTIONIST: "Recepción / Caja",
};

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const userName = session?.user?.name || session?.user?.email || "Usuario";
  const rawRole = (session?.user as { role?: string } | undefined)?.role || "";
  const userRole = ROLE_LABELS[rawRole] || rawRole || "Personal";

  return (
    <aside className="w-64 shrink-0 h-full flex flex-col bg-card border-r border-border">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-border flex items-center justify-center">
        <Link
          href="/dashboard"
          className="w-full bg-white px-4 py-2.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-center hover:opacity-95 transition-opacity"
        >
          <img
            src="/logo.png"
            alt="iFix Logo"
            className="h-10 w-auto object-contain"
          />
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all",
                isActive
                  ? "bg-primary text-white shadow-sm shadow-primary/30"
                  : "text-foreground/60 hover:bg-primary/10 hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Perfil de Usuario y Logout */}
      <div className="p-3 border-t border-border space-y-2">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-foreground/[0.03] border border-border/60">
          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-foreground truncate">{userName}</p>
            <p className="text-[10px] font-semibold text-primary uppercase tracking-wider">
              {userRole}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-medium text-red-500/80 hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
