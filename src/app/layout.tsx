import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SistemaIFIX",
  description: "Sistema de gestión para taller de reparación de celulares",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased dark`}>
      <body className="h-full bg-background text-foreground antialiased selection:bg-primary/30">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
