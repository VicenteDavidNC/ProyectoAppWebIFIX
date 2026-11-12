// Seed inicial — crea sucursal y admin por defecto
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Sucursal principal
  const branch = await prisma.branch.upsert({
    where: { id: 1 },
    update: {},
    create: { name: "Sucursal Principal", address: "Dirección aquí", phone: "0000000" },
  });

  // Admin por defecto
  const hashed = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@ifix.com" },
    update: {},
    create: {
      email: "admin@ifix.com",
      password: hashed,
      name: "Administrador",
      role: "ADMIN",
      branches: { connect: { id: branch.id } },
    },
  });

  console.log("✅ Seed completado");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
