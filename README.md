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

## Asignación de Módulos por Compañero

> Cada quien abre el archivo de su módulo y lee los comentarios `// ===` al inicio — ahí está todo lo que tiene que hacer.

| Módulo | Ruta del archivo | Responsable | Estado |
|---|---|---|---|
| 🔐 Login | `src/app/login/page.tsx` | — | ✅ Listo |
| 📊 Dashboard | `src/app/dashboard/page.tsx` | [Asignar] | 🔲 TODO |
| 🔧 Reparaciones | `src/app/reparaciones/page.tsx` | [Asignar] | 🔲 TODO |
| 📦 Inventario | `src/app/inventario/page.tsx` | [Asignar] | 🔲 TODO |
| 🛒 Ventas (POS) | `src/app/ventas/page.tsx` | [Asignar] | 🔲 TODO |
| 👥 Usuarios | `src/app/usuarios/page.tsx` | [Asignar] | 🔲 TODO |
| 📈 Reportes | `src/app/reportes/page.tsx` | [Asignar] | 🔲 TODO |
| 🏪 Sucursales | `src/app/sucursales/page.tsx` | [Asignar] | 🔲 TODO |
| 🌐 Portal Clientes | `src/app/portal/page.tsx` | [Asignar] | 🔲 TODO |
| 🗄️ **Base de Datos** | `prisma/schema.prisma` | **[Encargada de BD]** | 🔲 TODO |

> ❌ **Pedidos de mayoreo: NO incluido** — eliminado del alcance del proyecto.

## Estructura de archivos clave

```
src/
├── actions/          ← Lógica de servidor (Server Actions) — editar aquí los TODO
│   ├── repairs.ts    ← Reparaciones
│   ├── inventory.ts  ← Inventario
│   ├── sales.ts      ← Ventas
│   ├── users.ts      ← Usuarios
│   └── reports.ts    ← Reportes
├── app/              ← Páginas (Next.js App Router)
│   ├── login/        ← Login ✅
│   ├── dashboard/    ← Dashboard 🔲
│   ├── reparaciones/ ← Reparaciones 🔲
│   ├── inventario/   ← Inventario 🔲
│   ├── ventas/       ← Ventas 🔲
│   ├── usuarios/     ← Usuarios 🔲
│   ├── reportes/     ← Reportes 🔲
│   ├── sucursales/   ← Sucursales 🔲
│   └── portal/       ← Portal público 🔲
├── components/       ← Componentes reutilizables (modales, tablas, etc.)
│   └── Sidebar.tsx   ← Barra lateral ✅
└── lib/
    ├── prisma.ts     ← Conexión a BD ✅
    └── auth.ts       ← Configuración NextAuth ✅
prisma/
├── schema.prisma     ← 🗄️ DISEÑO DE BD — [Encargada de BD] 🔲
└── seed.ts           ← Datos iniciales — [Encargada de BD] 🔲
```

## 🗄️ Instrucciones para la encargada de Base de Datos

Tu trabajo está en el archivo **`prisma/schema.prisma`**. Está vacío esperándote.

### Flujo de trabajo:
```bash
# 1. Clona el repo y entra a la carpeta
git clone https://github.com/VicenteDavidNC/ProyectoAppWebIFIX
cd ProyectoAppWebIFIX

# 2. Instala dependencias
npm install

# 3. Copia y configura las variables de entorno
cp .env.example .env.local
# Edita .env.local: pon tu DATABASE_URL de MySQL

# 4. Cuando tengas modelos listos, crea la migración:
npx prisma migrate dev --name nombre_descriptivo

# 5. Para abrir el explorador visual de la BD:
npx prisma studio

# 6. Haz commit y push de tus cambios
git add prisma/
git commit -m "feat: agregar modelos [nombre]"
git push
```

### Referencia rápida de Prisma:
```prisma
model NombreTabla {
  id        Int      @id @default(autoincrement())
  nombre    String
  opcional  String?           // nullable
  numero    Int      @default(0)
  activo    Boolean  @default(true)
  otraTablaId Int
  otraTabla   OtraTabla @relation(fields: [otraTablaId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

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
