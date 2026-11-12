// ============================================================
// Seed — SistemaIFIX
// RESPONSABLE: [Encargada de BD]
//
// Aquí van los datos iniciales para poblar la BD en desarrollo.
// Agregar seeds conforme se vayan definiendo los modelos.
//
// Para correr el seed:
//   npx prisma db seed
// ============================================================

import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // TODO: Agregar datos iniciales cuando los modelos estén definidos
  console.log("⚠️  Seed vacío — agrega datos cuando tengas los modelos listos.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

