# SistemaIFIX

Sistema de gestión para taller de reparación de celulares.

## Stack
- Next.js 16 (App Router) + TypeScript
- MySQL + Prisma ORM
- NextAuth.js
- Tailwind CSS v4
- Lucide React

## Asignación de Módulos por Integrante

| Módulo | Archivo / Ruta | Responsable | Estado |
|---|---|---|:---:|
| 🔐 **Login** | `src/app/login/page.tsx` | **Jonathan** | ✅ Listo |
| 👥 **Empleados** | `src/app/usuarios/page.tsx`<br>`src/actions/users.ts` | **Jonathan** | 🔲 En progreso |
| 🗄️ **Base de Datos** | `prisma/schema.prisma`<br>`prisma/seed.ts` | **Camila** | 🔲 En progreso |
| 📦 **Inventario** | `src/app/inventario/page.tsx`<br>`src/actions/inventory.ts` | **Camila** | 🔲 En progreso |
| 📊 **Panel Principal (Dashboard)** | `src/app/dashboard/page.tsx` | **Abraham** | 🔲 En progreso |
| 📈 **Reportes** | `src/app/reportes/page.tsx`<br>`src/actions/reports.ts` | **Abraham** | 🔲 En progreso |
| 💵 **Caja de Ventas (POS)** | `src/app/ventas/page.tsx`<br>`src/actions/sales.ts` | **Vicente** | 🔲 En progreso |
| 🔧 **Reparaciones** | `src/app/reparaciones/page.tsx`<br>`src/actions/repairs.ts` | **Vicente** | 🔲 En progreso |
| 🏪 *Sucursales* | `src/app/sucursales/page.tsx` | *Vicente / General* | 🔲 Pendiente |
| 🌐 *Portal Clientes* | `src/app/portal/page.tsx` | *Vicente / General* | 🔲 Pendiente |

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
