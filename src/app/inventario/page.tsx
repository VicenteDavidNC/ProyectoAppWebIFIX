// ================================================================
// 📦 MÓDULO: INVENTARIO
// Responsable: [Nombre compañero]
// ================================================================
//
// QUÉ HAY QUE HACER AQUÍ:
//   1. Tabla con todos los artículos del inventario:
//      - Nombre, SKU, Categoría, Stock, Precio costo, Precio venta
//      - Indicador visual si el stock es bajo (ej. < 5)
//
//   2. Botón "Nuevo Artículo" → abre modal o formulario:
//      - Campos: nombre, SKU, categoría, descripción, precio, costo, stock
//
//   3. Acciones por artículo: Editar | Eliminar
//
//   4. Filtros: por categoría (SPARE_PART, ACCESSORY, DEVICE, OTHER)
//      y búsqueda por nombre/SKU
//
// CÓMO OBTENER LOS DATOS:
//   - Importar las actions desde "@/actions/inventory"
//   - Este es un Server Component — llama a getInventory(branchId) aquí
//   - Los modales/formularios van como Client Components separados
//     en src/components/ (ej. NewInventoryModal.tsx, EditInventoryModal.tsx)
//
// ACTIONS YA DEFINIDAS (completar lógica interna):
//   - getInventory(branchId)
//   - createInventoryItemAction(formData)
//   - updateInventoryItemAction(id, formData)
//   - deleteInventoryItemAction(id)
//
// ================================================================

export default async function InventarioPage() {
  // TODO: const inventory = await getInventory(branchId);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Inventario</h1>
        {/* TODO: Botón "Nuevo Artículo" que abra el modal */}
        <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold">
          + Nuevo Artículo
        </button>
      </div>

      {/* TODO: Filtros de búsqueda y categoría */}

      {/* TODO: Tabla de inventario */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <p className="text-foreground/40 text-sm">[ Tabla de inventario aquí ]</p>
      </div>

      {/* TODO: Modal de nuevo/editar artículo */}
    </div>
  );
}
