# SistemaIFIX

Sistema de gestión para taller de reparación de celulares.

## Stack
- Next.js 16 (App Router) + TypeScript
- MySQL + Prisma ORM
- NextAuth.js
- Tailwind CSS v4
- Lucide React

## Módulos

| Módulo | Archivo | Responsable |
|---|---|---|
| Login | `src/app/login/page.tsx` | — |
| Dashboard | `src/app/dashboard/page.tsx` | |
| Reparaciones | `src/app/reparaciones/page.tsx` | |
| Inventario | `src/app/inventario/page.tsx` | |
| Ventas | `src/app/ventas/page.tsx` | |
| Usuarios | `src/app/usuarios/page.tsx` | |
| Reportes | `src/app/reportes/page.tsx` | |
| Sucursales | `src/app/sucursales/page.tsx` | |
| Portal Clientes | `src/app/portal/page.tsx` | |
| Base de Datos | `prisma/schema.prisma` | |

## Instalación

```bash
npm install
cp .env.example .env.local
npx prisma migrate dev --name init
npm run dev
```

## Base de Datos

El schema está en `prisma/schema.prisma`. Para aplicar cambios:

```bash
npx prisma migrate dev --name nombre_cambio
npx prisma studio   # explorador visual
```
