# SistemaIFIX — Proyecto Equipo

Sistema de gestión para taller de reparación de celulares.

## Stack Tecnológico
- **Framework:** Next.js 16 (App Router)
- **Lenguaje:** TypeScript
- **Base de datos:** MySQL + Prisma ORM
- **Auth:** NextAuth.js (Credentials)
- **Estilos:** Tailwind CSS v4
- **Iconos:** Lucide React
- **Animaciones:** Motion (Framer Motion)

## Módulos incluidos
| Módulo | Ruta | Estado |
|---|---|---|
| Login | `/login` | ✅ Esqueleto |
| Dashboard | `/dashboard` | 🔲 TODO |
| Reparaciones | `/reparaciones` | 🔲 TODO |
| Inventario | `/inventario` | 🔲 TODO |
| Ventas (POS) | `/ventas` | 🔲 TODO |
| Usuarios | `/usuarios` | 🔲 TODO |
| Reportes | `/reportes` | 🔲 TODO |
| Sucursales | `/sucursales` | 🔲 TODO |
| Portal Clientes | `/portal` | 🔲 TODO |

> ❌ **Pedidos de mayoreo: NO incluido** — eliminado del alcance del proyecto.

## Instalación

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales

# 3. Generar cliente Prisma y migrar BD
npx prisma migrate dev --name init

# 4. Seed (usuario admin por defecto)
npx prisma db seed

# 5. Correr en desarrollo
npm run dev
```

## Credenciales por defecto (seed)
- **Email:** admin@ifix.com
- **Password:** admin123
