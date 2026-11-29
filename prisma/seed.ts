import { PrismaClient, Role, ItemCategory, RepairStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando seed de la base de datos SistemaIFIX...");

  // 1. Limpiar datos existentes (en orden inverso de dependencias)
  await prisma.saleItem.deleteMany({});
  await prisma.sale.deleteMany({});
  await prisma.repair.deleteMany({});
  await prisma.inventoryItem.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.branch.deleteMany({});

  try {
    await prisma.$executeRawUnsafe(`ALTER TABLE Branch AUTO_INCREMENT = 1`);
    await prisma.$executeRawUnsafe(`ALTER TABLE User AUTO_INCREMENT = 1`);
    await prisma.$executeRawUnsafe(`ALTER TABLE InventoryItem AUTO_INCREMENT = 1`);
    await prisma.$executeRawUnsafe(`ALTER TABLE Repair AUTO_INCREMENT = 1`);
    await prisma.$executeRawUnsafe(`ALTER TABLE Sale AUTO_INCREMENT = 1`);
    await prisma.$executeRawUnsafe(`ALTER TABLE SaleItem AUTO_INCREMENT = 1`);
  } catch (e) {
    console.log("Nota sobre AUTO_INCREMENT:", e);
  }

  // 2. Crear Sucursales
  const branchCentro = await prisma.branch.create({
    data: {
      name: "Sucursal Centro",
      address: "Av. Juárez 123, Col. Centro",
      phone: "322-222-1111",
    },
  });

  const branchPlaza = await prisma.branch.create({
    data: {
      name: "Sucursal Plaza Caracol",
      address: "Blvd. Francisco Medina Ascencio 2180, Local 14",
      phone: "322-222-2222",
    },
  });

  console.log("Sucursales creadas");

  // 3. Crear Usuarios con Contraseñas Encriptadas
  const passwordAdmin = await bcrypt.hash("admin123", 10);
  const passwordTech = await bcrypt.hash("tecnico123", 10);
  const passwordRecep = await bcrypt.hash("recepcion123", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@ifix.com",
      password: passwordAdmin,
      name: "Administrador General",
      phone: "322-100-0001",
      role: Role.ADMIN,
      branches: { connect: [{ id: branchCentro.id }, { id: branchPlaza.id }] },
    },
  });

  const tech1 = await prisma.user.create({
    data: {
      email: "tecnico@ifix.com",
      password: passwordTech,
      name: "Juan Pérez (Técnico)",
      phone: "322-100-0002",
      role: Role.TECHNICIAN,
      branches: { connect: [{ id: branchCentro.id }] },
    },
  });

  const receptionist = await prisma.user.create({
    data: {
      email: "recepcion@ifix.com",
      password: passwordRecep,
      name: "Andres Herrera",
      phone: "322-100-0003",
      role: Role.RECEPTIONIST,
      branches: { connect: [{ id: branchCentro.id }] },
    },
  });

  console.log("Usuarios creados (admin, técnico, recepción)");

  // 4. Crear Artículos de Inventario
  const itemPantallaIphone = await prisma.inventoryItem.create({
    data: {
      name: "Pantalla OLED iPhone 13",
      sku: "DISP-IP13-OLED",
      category: ItemCategory.SPARE_PART,
      description: "Pantalla OLED de reemplazo calidad original",
      cost: 1100.0,
      price: 1850.0,
      stock: 8,
      branchId: branchCentro.id,
    },
  });

  const itemPantallaSamsung = await prisma.inventoryItem.create({
    data: {
      name: "Pantalla Samsung Galaxy S21 AMOLED",
      sku: "DISP-SAMS21",
      category: ItemCategory.SPARE_PART,
      description: "Display completo con marco para S21",
      cost: 950.0,
      price: 1650.0,
      stock: 6,
      branchId: branchCentro.id,
    },
  });

  const itemBateriaIphone = await prisma.inventoryItem.create({
    data: {
      name: "Batería iPhone 11 (3110 mAh)",
      sku: "BAT-IP11",
      category: ItemCategory.SPARE_PART,
      description: "Batería certificada con chip original",
      cost: 380.0,
      price: 850.0,
      stock: 15,
      branchId: branchCentro.id,
    },
  });

  const itemCentroCarga = await prisma.inventoryItem.create({
    data: {
      name: "Flex Centro de Carga USB-C Universal",
      sku: "CC-USBC-01",
      category: ItemCategory.SPARE_PART,
      description: "Flex de carga rápida con micrófono",
      cost: 120.0,
      price: 350.0,
      stock: 25,
      branchId: branchCentro.id,
    },
  });

  const itemCristalTemplado = await prisma.inventoryItem.create({
    data: {
      name: "Cristal Templado 9D Curvo",
      sku: "ACC-CRISTAL9D",
      category: ItemCategory.ACCESSORY,
      description: "Protector de pantalla vidrio templado alta dureza",
      cost: 35.0,
      price: 150.0,
      stock: 50,
      branchId: branchCentro.id,
    },
  });

  const itemCargador = await prisma.inventoryItem.create({
    data: {
      name: "Cargador Carga Rápida 25W USB-C",
      sku: "ACC-CARG25W",
      category: ItemCategory.ACCESSORY,
      description: "Adaptador de corriente tipo C con Power Delivery",
      cost: 180.0,
      price: 399.0,
      stock: 20,
      branchId: branchCentro.id,
    },
  });

  console.log("Inventario cargado");

  // 5. Crear Reparaciones de Ejemplo
  await prisma.repair.create({
    data: {
      ticketNumber: "REP-2026-001",
      status: RepairStatus.IN_PROGRESS,
      customerName: "Carlos Mendoza",
      customerPhone: "322-123-4567",
      customerEmail: "carlos.mendoza@email.com",
      deviceBrand: "Apple",
      deviceModel: "iPhone 13",
      devicePassword: "patrón en L",
      isPoweredOn: true,
      isWet: false,
      hasSim: true,
      hasCase: true,
      problemDescription: "Cristal estrellado por caída. El touch falla en la esquina superior.",
      diagnosis: "Se requiere cambio completo de módulo de pantalla OLED.",
      repairNotes: "Técnico trabajando en la transferencia de TrueTone.",
      estimatedCost: 1850.0,
      finalCost: 1850.0,
      branchId: branchCentro.id,
      techId: tech1.id,
    },
  });

  await prisma.repair.create({
    data: {
      ticketNumber: "REP-2026-002",
      status: RepairStatus.READY,
      customerName: "Mariana López",
      customerPhone: "322-765-4321",
      customerEmail: "mariana.lpz@email.com",
      deviceBrand: "Samsung",
      deviceModel: "Galaxy S21",
      devicePassword: "1234",
      isPoweredOn: true,
      isWet: false,
      hasSim: false,
      hasCase: false,
      problemDescription: "No carga con el cable. Tiene falso contacto.",
      diagnosis: "Pin de carga sulfatado y dañado físicamente.",
      repairNotes: "Se cambió flex centro de carga USB-C. Carga rápida funcionando al 100%.",
      estimatedCost: 550.0,
      finalCost: 550.0,
      branchId: branchCentro.id,
      techId: tech1.id,
    },
  });

  await prisma.repair.create({
    data: {
      ticketNumber: "REP-2026-003",
      status: RepairStatus.PENDING,
      customerName: "Roberto Gómez",
      customerPhone: "322-987-6543",
      deviceBrand: "Xiaomi",
      deviceModel: "Redmi Note 11",
      isPoweredOn: false,
      isWet: true,
      hasSim: true,
      hasCase: true,
      problemDescription: "Se cayó al agua. No enciende.",
      diagnosis: "Pendiente de desarme y tina ultrasónica.",
      estimatedCost: 800.0,
      branchId: branchCentro.id,
    },
  });

  console.log("Reparaciones de muestra creadas");

  // 6. Crear una Venta de Ejemplo
  const sale = await prisma.sale.create({
    data: {
      total: 549.0,
      branchId: branchCentro.id,
      userId: receptionist.id,
      items: {
        create: [
          {
            inventoryItemId: itemCristalTemplado.id,
            quantity: 1,
            unitPrice: 150.0,
            subtotal: 150.0,
          },
          {
            inventoryItemId: itemCargador.id,
            quantity: 1,
            unitPrice: 399.0,
            subtotal: 399.0,
          },
        ],
      },
    },
  });

  console.log("Venta de prueba registrada (ID:", sale.id, ")");
  console.log("Base de datos poblada con éxito!");
}

main()
  .catch((e) => {
    console.error("Error en el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
