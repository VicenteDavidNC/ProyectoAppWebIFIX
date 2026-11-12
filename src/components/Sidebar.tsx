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
  Store,
  LogOut,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { clsx } from "clsx";

const navItems = [
  { href: "/dashboard",     label: "Dashboard",    icon: LayoutDashboard },
  { href: "/reparaciones",  label: "Reparaciones", icon: Wrench },
  { href: "/inventario",    label: "Inventario",   icon: Package },
  { href: "/ventas",        label: "Ventas",       icon: ShoppingCart },
  { href: "/usuarios",      label: "Usuarios",     icon: Users },
  { href: "/reportes",      label: "Reportes",     icon: BarChart2 },
  { href: "/sucursales",    label: "Sucursales",   icon: Store },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 h-full flex flex-col bg-card border-r border-border">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-border">
        <span className="text-xl font-black tracking-tight text-primary">SistemaIFIX</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors",
              pathname.startsWith(href)
                ? "bg-primary text-white"
                : "text-foreground/60 hover:bg-primary/10 hover:text-foreground"
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-border">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium text-foreground/60 hover:bg-red-500/10 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}

