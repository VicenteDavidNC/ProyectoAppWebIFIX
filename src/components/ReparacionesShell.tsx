"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";

export function ReparacionesShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPrintPage = pathname?.endsWith("/print");

  if (isPrintPage) {
    return <div className="min-h-screen bg-white text-neutral-900">{children}</div>;
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden print:h-auto print:overflow-visible">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 print:overflow-visible print:p-0">
        {children}
      </main>
    </div>
  );
}
