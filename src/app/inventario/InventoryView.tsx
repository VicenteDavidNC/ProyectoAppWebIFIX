"use client";

import React, { useState, useTransition, useMemo } from "react";
import { ItemCategory } from "@prisma/client";
import {
  Package,
  Boxes,
  AlertTriangle,
  Plus,
  Search,
  Pencil,
  Trash2,
  MapPin,
  DollarSign,
  TrendingUp,
  X,
  Loader2,
  PlusCircle,
  MinusCircle,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import {
  createInventoryItemAction,
  updateInventoryItemAction,
  adjustStockAction,
  deleteInventoryItemAction,
} from "@/actions/inventory";

interface Branch {
  id: number;
  name: string;
  address?: string | null;
  phone?: string | null;
}

interface InventoryItemType {
  id: number;
  name: string;
  sku: string | null;
  category: ItemCategory;
  description: string | null;
  price: number;
  cost: number;
  stock: number;
  branchId: number;
  branch: {
    id: number;
    name: string;
  };
  _count?: {
    saleItems: number;
  };
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface StatsType {
  totalProducts: number;
  totalUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  criticalCount: number;
  totalCostValuation: number;
  totalRetailValuation: number;
  estimatedProfit: number;
}

interface InventoryViewProps {
  initialItems: InventoryItemType[];
  initialStats: StatsType;
  branches: Branch[];
}

const CATEGORY_LABELS: Record<ItemCategory, { label: string; bg: string; text: string; border: string }> = {
  SPARE_PART: {
    label: "Refacción",
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/20",
  },
  ACCESSORY: {
    label: "Accesorio",
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    border: "border-purple-500/20",
  },
  DEVICE: {
    label: "Dispositivo",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/20",
  },
  OTHER: {
    label: "Otro",
    bg: "bg-slate-500/10",
    text: "text-slate-400",
    border: "border-slate-500/20",
  },
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  }).format(amount);
};

export function InventoryView({
  initialItems,
  initialStats,
  branches,
}: InventoryViewProps) {
  const [items, setItems] = useState<InventoryItemType[]>(initialItems);
  const [stats, setStats] = useState<StatsType>(initialStats);
  const [isPending, startTransition] = useTransition();

  // Filtrado exclusivo por ID o por Nombre
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | "ID" | "NAME">("ALL");

  // Estado para alertas y notificaciones
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Modales
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItemType | null>(null);

  const [isAdjustStockModalOpen, setIsAdjustStockModalOpen] = useState(false);
  const [adjustingItem, setAdjustingItem] = useState<InventoryItemType | null>(null);
  const [adjustType, setAdjustType] = useState<"ADD" | "SUBTRACT" | "SET">("ADD");
  const [adjustQuantity, setAdjustQuantity] = useState<number>(1);
  const [adjustReason, setAdjustReason] = useState<string>("");

  const [deleteConfirmItem, setDeleteConfirmItem] = useState<InventoryItemType | null>(null);

  // Formulario Item (Crear / Editar)
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "SPARE_PART" as ItemCategory,
    description: "",
    cost: "",
    price: "",
    stock: "0",
    branchId: branches[0]?.id?.toString() || "1",
  });

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // Recalcular métricas de estadísticas localmente
  const recalculateStats = (currentItems: InventoryItemType[]): StatsType => {
    const totalProducts = currentItems.length;
    let totalUnits = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let totalCostValuation = 0;
    let totalRetailValuation = 0;

    for (const item of currentItems) {
      totalUnits += item.stock;
      if (item.stock === 0) {
        outOfStockCount++;
      } else if (item.stock <= 5) {
        lowStockCount++;
      }
      totalCostValuation += item.cost * item.stock;
      totalRetailValuation += item.price * item.stock;
    }

    return {
      totalProducts,
      totalUnits,
      lowStockCount,
      outOfStockCount,
      criticalCount: lowStockCount + outOfStockCount,
      totalCostValuation,
      totalRetailValuation,
      estimatedProfit: totalRetailValuation - totalCostValuation,
    };
  };

  // Abrir modal de creación
  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      sku: "",
      category: ItemCategory.SPARE_PART,
      description: "",
      cost: "",
      price: "",
      stock: "0",
      branchId: branches[0]?.id?.toString() || "1",
    });
    setIsItemModalOpen(true);
  };

  // Abrir modal de edición
  const openEditModal = (item: InventoryItemType) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      sku: item.sku || "",
      category: item.category,
      description: item.description || "",
      cost: item.cost.toString(),
      price: item.price.toString(),
      stock: item.stock.toString(),
      branchId: item.branchId.toString(),
    });
    setIsItemModalOpen(true);
  };

  // Generador de SKU inteligente
  const generateSku = () => {
    const prefixMap: Record<ItemCategory, string> = {
      SPARE_PART: "REF",
      ACCESSORY: "ACC",
      DEVICE: "DEV",
      OTHER: "ART",
    };
    const prefix = prefixMap[formData.category] || "ART";
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const cleanName = formData.name
      .replace(/[^a-zA-Z0-9]/g, "")
      .substring(0, 4)
      .toUpperCase();
    const newSku = cleanName ? `${prefix}-${cleanName}-${randomHex}` : `${prefix}-${randomHex}`;
    setFormData((prev) => ({ ...prev, sku: newSku }));
  };

  // Guardar creación o edición
  const handleSubmitItem = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        name: formData.name,
        sku: formData.sku || null,
        category: formData.category,
        description: formData.description || null,
        cost: parseFloat(formData.cost) || 0,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock, 10) || 0,
        branchId: parseInt(formData.branchId, 10),
      };

      if (editingItem) {
        const res = await updateInventoryItemAction(editingItem.id, payload);
        if (res.success && res.item) {
          const updatedItems = items.map((i) =>
            i.id === editingItem.id ? (res.item as unknown as InventoryItemType) : i
          );
          setItems(updatedItems);
          setStats(recalculateStats(updatedItems));
          setIsItemModalOpen(false);
          showNotification("success", `Artículo "${payload.name}" actualizado correctamente.`);
        } else {
          showNotification("error", res.error || "Error al actualizar el artículo.");
        }
      } else {
        const res = await createInventoryItemAction(payload);
        if (res.success && res.item) {
          const updatedItems = [...items, res.item as unknown as InventoryItemType];
          setItems(updatedItems);
          setStats(recalculateStats(updatedItems));
          setIsItemModalOpen(false);
          showNotification("success", `Artículo "${payload.name}" registrado con éxito.`);
        } else {
          showNotification("error", res.error || "Error al registrar el artículo.");
        }
      }
    });
  };

  // Ajuste rápido +/- 1 unidad en la tabla
  const handleQuickStock = (item: InventoryItemType, type: "ADD" | "SUBTRACT") => {
    if (type === "SUBTRACT" && item.stock <= 0) return;

    startTransition(async () => {
      const res = await adjustStockAction(item.id, {
        type,
        quantity: 1,
        reason: type === "ADD" ? "Incremento rápido +1" : "Decremento rápido -1",
      });

      if (res.success && res.item) {
        const updatedItems = items.map((i) =>
          i.id === item.id ? { ...i, stock: res.item!.stock } : i
        );
        setItems(updatedItems);
        setStats(recalculateStats(updatedItems));
      } else {
        showNotification("error", res.error || "No se pudo ajustar el stock.");
      }
    });
  };

  // Abrir modal de ajuste avanzado de stock
  const openAdjustStockModal = (item: InventoryItemType) => {
    setAdjustingItem(item);
    setAdjustType("ADD");
    setAdjustQuantity(1);
    setAdjustReason("");
    setIsAdjustStockModalOpen(true);
  };

  // Confirmar ajuste avanzado de stock
  const handleConfirmAdjustStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem) return;

    startTransition(async () => {
      const res = await adjustStockAction(adjustingItem.id, {
        type: adjustType,
        quantity: adjustQuantity,
        reason: adjustReason.trim() || undefined,
      });

      if (res.success && res.item) {
        const updatedItems = items.map((i) =>
          i.id === adjustingItem.id ? { ...i, stock: res.item!.stock } : i
        );
        setItems(updatedItems);
        setStats(recalculateStats(updatedItems));
        setIsAdjustStockModalOpen(false);
        showNotification(
          "success",
          `Stock de "${adjustingItem.name}" actualizado a ${res.item.stock} unidades.`
        );
      } else {
        showNotification("error", res.error || "Error al procesar el ajuste de stock.");
      }
    });
  };

  // Confirmar eliminación
  const handleDeleteItem = () => {
    if (!deleteConfirmItem) return;

    startTransition(async () => {
      const res = await deleteInventoryItemAction(deleteConfirmItem.id);
      if (res.success) {
        const updatedItems = items.filter((i) => i.id !== deleteConfirmItem.id);
        setItems(updatedItems);
        setStats(recalculateStats(updatedItems));
        showNotification("success", `Artículo "${deleteConfirmItem.name}" eliminado del inventario.`);
        setDeleteConfirmItem(null);
      } else {
        showNotification("error", res.error || "No se pudo eliminar el artículo.");
        setDeleteConfirmItem(null);
      }
    });
  };

  // Filtrado exclusivo por ID o por Nombre
  const filteredItems = useMemo(() => {
    if (!searchTerm.trim()) return items;

    const query = searchTerm.trim().toLowerCase();
    const numericQuery = parseInt(query, 10);
    const isNumeric = !isNaN(numericQuery) && String(numericQuery) === query;

    return items.filter((item) => {
      if (filterType === "ID") {
        return isNumeric && item.id === numericQuery;
      }

      if (filterType === "NAME") {
        return item.name.toLowerCase().includes(query);
      }

      // Modo por defecto: ID o Nombre
      const matchesId = isNumeric && item.id === numericQuery;
      const matchesName = item.name.toLowerCase().includes(query);

      return matchesId || matchesName;
    });
  }, [items, searchTerm, filterType]);

  // Cálculos de margen en vivo en formulario
  const formCost = parseFloat(formData.cost) || 0;
  const formPrice = parseFloat(formData.price) || 0;
  const formMargin = formCost > 0 ? (((formPrice - formCost) / formCost) * 100).toFixed(1) : "0.0";
  const formProfit = formPrice - formCost;

  return (
    <div className="space-y-6">
      {/* Notificación flotante / Banner */}
      {notification && (
        <div
          className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${
            notification.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          <div className="flex items-center gap-3">
            {notification.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <span className="text-sm font-medium">{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-foreground/50 hover:text-foreground p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Encabezado Principal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">
              Inventario & Control de Stock
            </h1>
            {isPending && <Loader2 className="w-5 h-5 text-primary animate-spin" />}
          </div>
          <p className="text-sm text-foreground/60 mt-1">
            Gestión de refacciones, accesorios y control de existencias en tiempo real.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Artículo</span>
          </button>
        </div>
      </div>

      {/* Métricas y Tarjetas KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Productos */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-foreground/50 uppercase tracking-wider">
              Artículos Registrados
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-foreground">{stats.totalProducts}</p>
          <p className="text-xs text-foreground/50 mt-1">Total de productos en catálogo</p>
        </div>

        {/* Unidades Totales en Stock */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-foreground/50 uppercase tracking-wider">
              Unidades Físicas
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Boxes className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-foreground">{stats.totalUnits}</p>
          <p className="text-xs text-foreground/50 mt-1">Piezas físicas disponibles</p>
        </div>

        {/* Alertas Críticas (Agotados / Stock Bajo) */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Alertas de Stock
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-black text-amber-400">{stats.criticalCount}</p>
            <span className="text-xs text-foreground/50">
              ({stats.outOfStockCount} agotados / {stats.lowStockCount} por agotarse)
            </span>
          </div>
          <p className="text-xs text-foreground/40 mt-1">Artículos con stock ≤ 5 unidades</p>
        </div>

        {/* Valorización de Inventario */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-foreground/50 uppercase tracking-wider">
              Valor de Almacén
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-foreground">
            {formatCurrency(stats.totalCostValuation)}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Venta est.: {formatCurrency(stats.totalRetailValuation)}</span>
          </div>
        </div>
      </div>

      {/* Barra de Filtrado: Únicamente por ID o por Nombre */}
      <div className="bg-card border border-border rounded-2xl p-4 md:p-5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Selector de modo de filtrado (ID o Nombre) */}
          <div className="w-full sm:w-48 shrink-0">
            <label className="block text-[11px] font-bold text-foreground/60 uppercase tracking-wider mb-1.5">
              Filtrar por:
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as "ALL" | "ID" | "NAME")}
              aria-label="Criterio de filtrado"
              className="w-full px-3 py-2.5 bg-background border border-border rounded-xl text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            >
              <option value="ALL">🔍 ID o Nombre</option>
              <option value="ID">🔢 Solo por ID</option>
              <option value="NAME">📝 Solo por Nombre</option>
            </select>
          </div>

          {/* Campo de búsqueda */}
          <div className="flex-1">
            <label className="block text-[11px] font-bold text-foreground/60 uppercase tracking-wider mb-1.5">
              {filterType === "ID"
                ? "Ingresa el número de ID:"
                : filterType === "NAME"
                ? "Ingresa el nombre del artículo:"
                : "Buscar por ID o Nombre:"}
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
              <input
                type={filterType === "ID" ? "number" : "text"}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  filterType === "ID"
                    ? "Ej. 1, 2, 5..."
                    : filterType === "NAME"
                    ? "Ej. Pantalla iPhone, Batería Samsung..."
                    : "Escribe el ID (ej. 3) o el nombre del artículo..."
                }
                className="w-full pl-10 pr-9 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground p-0.5"
                  title="Limpiar búsqueda"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de Inventario */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-background/50 text-[11px] font-bold text-foreground/50 uppercase tracking-wider">
                <th className="py-3.5 px-4 w-16 text-center">ID</th>
                <th className="py-3.5 px-4">Artículo / Refacción</th>
                <th className="py-3.5 px-4">Categoría</th>
                <th className="py-3.5 px-4">Sucursal</th>
                <th className="py-3.5 px-4">Costo / Venta</th>
                <th className="py-3.5 px-4 text-center">Stock Actual</th>
                <th className="py-3.5 px-4 text-center">Control Rápido</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-foreground/50">
                    <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="font-semibold text-base text-foreground/70">
                      No se encontraron artículos
                    </p>
                    <p className="text-xs text-foreground/40 mt-1 max-w-sm mx-auto">
                      {searchTerm
                        ? `No hay ningún artículo que coincida con "${searchTerm}".`
                        : "No hay artículos registrados en el inventario."}
                    </p>
                    {searchTerm ? (
                      <button
                        onClick={() => setSearchTerm("")}
                        className="mt-4 inline-flex items-center gap-1.5 bg-background border border-border px-3.5 py-1.5 rounded-xl text-xs font-semibold hover:border-primary/40 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        Limpiar filtro
                      </button>
                    ) : (
                      <button
                        onClick={openCreateModal}
                        className="mt-4 inline-flex items-center gap-2 bg-primary/20 text-primary hover:bg-primary/30 px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Registrar primer artículo
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const catStyle = CATEGORY_LABELS[item.category] || CATEGORY_LABELS.OTHER;
                  const marginPct =
                    item.cost > 0
                      ? (((item.price - item.cost) / item.cost) * 100).toFixed(0)
                      : "100";

                  // Determinar estado de stock
                  let stockBadge = (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      {item.stock} disponibles
                    </span>
                  );

                  if (item.stock === 0) {
                    stockBadge = (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30 animate-pulse">
                        <AlertTriangle className="w-3 h-3" />
                        Agotado (0)
                      </span>
                    );
                  } else if (item.stock <= 5) {
                    stockBadge = (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        <AlertTriangle className="w-3 h-3" />
                        Bajo: {item.stock} piezas
                      </span>
                    );
                  }

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-primary/[0.02] transition-colors group"
                    >
                      {/* ID */}
                      <td className="py-4 px-4 text-center">
                        <span className="font-mono text-xs font-bold px-2 py-1 rounded-lg bg-background border border-border text-foreground/70">
                          #{item.id}
                        </span>
                      </td>

                      {/* Nombre y SKU */}
                      <td className="py-4 px-4">
                        <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {item.name}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          {item.sku ? (
                            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-background border border-border text-foreground/60">
                              {item.sku}
                            </span>
                          ) : (
                            <span className="text-[11px] text-foreground/30 italic">Sin SKU</span>
                          )}
                          {item.description && (
                            <span
                              className="text-xs text-foreground/40 truncate max-w-[200px]"
                              title={item.description}
                            >
                              {item.description}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Categoría */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                        >
                          {catStyle.label}
                        </span>
                      </td>

                      {/* Sucursal */}
                      <td className="py-4 px-4 text-xs text-foreground/70">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-foreground/40 shrink-0" />
                          <span>{item.branch?.name || "Sin sucursal"}</span>
                        </div>
                      </td>

                      {/* Costo / Venta */}
                      <td className="py-4 px-4">
                        <div className="font-bold text-foreground">
                          {formatCurrency(item.price)}
                        </div>
                        <div className="text-[11px] text-foreground/50 flex items-center gap-1 mt-0.5">
                          <span>Costo: {formatCurrency(item.cost)}</span>
                          <span className="text-emerald-400 font-medium">
                            (+{marginPct}%)
                          </span>
                        </div>
                      </td>

                      {/* Stock y Estado */}
                      <td className="py-4 px-4 text-center">
                        {stockBadge}
                      </td>

                      {/* Control Rápido de Stock (+/- y Ajustar) */}
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleQuickStock(item, "SUBTRACT")}
                            disabled={isPending || item.stock <= 0}
                            title="Restar 1 unidad"
                            className="p-1 rounded-lg hover:bg-red-500/10 text-foreground/60 hover:text-red-400 disabled:opacity-20 disabled:hover:bg-transparent transition-all"
                          >
                            <MinusCircle className="w-5 h-5" />
                          </button>

                          <span className="w-8 text-center font-black text-sm text-foreground">
                            {item.stock}
                          </span>

                          <button
                            onClick={() => handleQuickStock(item, "ADD")}
                            disabled={isPending}
                            title="Agregar 1 unidad"
                            className="p-1 rounded-lg hover:bg-emerald-500/10 text-foreground/60 hover:text-emerald-400 disabled:opacity-20 transition-all"
                          >
                            <PlusCircle className="w-5 h-5" />
                          </button>

                          <button
                            onClick={() => openAdjustStockModal(item)}
                            title="Ajuste avanzado de stock"
                            className="ml-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-background border border-border hover:border-primary/40 text-foreground/70 hover:text-primary transition-all"
                          >
                            Ajustar
                          </button>
                        </div>
                      </td>

                      {/* Acciones */}
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(item)}
                            title="Editar artículo"
                            className="p-2 rounded-xl text-foreground/60 hover:text-primary hover:bg-primary/10 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmItem(item)}
                            title="Eliminar artículo"
                            className="p-2 rounded-xl text-foreground/60 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pie de tabla con resumen */}
        <div className="p-4 bg-background/50 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-foreground/50">
          <span>
            Mostrando <strong className="text-foreground">{filteredItems.length}</strong> de{" "}
            <strong className="text-foreground">{items.length}</strong> artículos registrados.
          </span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Stock óptimo
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span> Bajo stock (≤ 5)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-400"></span> Agotado (0)
            </span>
          </div>
        </div>
      </div>

      {/* ================= MODAL 1: CREAR / EDITAR ARTÍCULO ================= */}
      {isItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-card border border-border w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Package className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-lg text-foreground">
                  {editingItem ? `Editar Artículo (#${editingItem.id})` : "Nuevo Artículo en Inventario"}
                </h3>
              </div>
              <button
                onClick={() => setIsItemModalOpen(false)}
                className="text-foreground/40 hover:text-foreground p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitItem} className="p-6 overflow-y-auto space-y-4">
              {/* Nombre */}
              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  Nombre del Producto / Refacción *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej. Pantalla OLED iPhone 14 Pro"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {/* SKU con generador automático */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-foreground/70 uppercase tracking-wider">
                    Código SKU / Barras
                  </label>
                  <button
                    type="button"
                    onClick={generateSku}
                    className="text-xs text-primary hover:text-primary-hover flex items-center gap-1 font-semibold"
                  >
                    <Sparkles className="w-3 h-3" />
                    Generar código automático
                  </button>
                </div>
                <input
                  type="text"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="Ej. DISP-IP14P-OLED"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm font-mono text-foreground placeholder-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {/* Categoría & Sucursal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Categoría *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value as ItemCategory })
                    }
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="SPARE_PART">🔧 Refacción / Repuesto</option>
                    <option value="ACCESSORY">🎧 Accesorio</option>
                    <option value="DEVICE">📱 Dispositivo / Teléfono</option>
                    <option value="OTHER">📦 Otro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Sucursal Asignada *
                  </label>
                  <select
                    value={formData.branchId}
                    onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id.toString()}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Costo y Precio de Venta */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Costo de Adquisición ($ MXN) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40 text-sm">
                      $
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                      placeholder="0.00"
                      className="w-full pl-8 pr-3.5 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Precio de Venta al Público ($ MXN) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40 text-sm">
                      $
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="0.00"
                      className="w-full pl-8 pr-3.5 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>
              </div>

              {/* Panel de Margen Calculado */}
              <div className="p-3 rounded-xl bg-background border border-border flex items-center justify-between text-xs">
                <span className="text-foreground/60 font-medium">Margen estimado de ganancia:</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-bold ${
                      formProfit >= 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {formatCurrency(formProfit)} ({formMargin}%)
                  </span>
                </div>
              </div>

              {/* Stock */}
              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  {editingItem ? "Stock Actual (Unidades)" : "Stock Inicial (Unidades) *"}
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  Descripción o Modelos Compatibles
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detalles técnicos, calidad del repuesto, compatibilidad de dispositivos..."
                  className="w-full px-3.5 py-2 bg-background border border-border rounded-xl text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                />
              </div>

              {/* Botones de acción */}
              <div className="pt-3 border-t border-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-border text-foreground/70 hover:bg-foreground/5 text-sm font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-primary/20 transition-all disabled:opacity-50"
                >
                  {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingItem ? "Guardar Cambios" : "Registrar Artículo"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: AJUSTE AVANZADO DE STOCK ================= */}
      {isAdjustStockModalOpen && adjustingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-foreground">Control de Stock</h3>
                <p className="text-xs text-foreground/50 truncate max-w-[280px]">
                  #{adjustingItem.id} - {adjustingItem.name}
                </p>
              </div>
              <button
                onClick={() => setIsAdjustStockModalOpen(false)}
                className="text-foreground/40 hover:text-foreground p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAdjustStock} className="p-6 space-y-4">
              {/* Resumen actual */}
              <div className="p-3.5 rounded-xl bg-background border border-border flex items-center justify-between">
                <span className="text-xs text-foreground/60">Stock Actual:</span>
                <span className="text-lg font-black text-foreground">
                  {adjustingItem.stock} unidades
                </span>
              </div>

              {/* Selector de Operación */}
              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-2">
                  Tipo de Operación
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustType("ADD")}
                    className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all text-center ${
                      adjustType === "ADD"
                        ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                        : "bg-background border-border text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    📥 Entrada (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType("SUBTRACT")}
                    className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all text-center ${
                      adjustType === "SUBTRACT"
                        ? "bg-red-500/20 border-red-500 text-red-300"
                        : "bg-background border-border text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    📤 Salida (-)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType("SET")}
                    className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all text-center ${
                      adjustType === "SET"
                        ? "bg-blue-500/20 border-blue-500 text-blue-300"
                        : "bg-background border-border text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    ⚖️ Conteo (=)
                  </button>
                </div>
              </div>

              {/* Cantidad */}
              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  {adjustType === "SET"
                    ? "Conteo Físico Real (Nuevo Total)"
                    : "Cantidad de Unidades"}
                </label>
                <input
                  type="number"
                  min={adjustType === "SET" ? "0" : "1"}
                  required
                  value={adjustQuantity}
                  onChange={(e) => setAdjustQuantity(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-lg font-bold text-center text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {/* Motivo */}
              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  Motivo / Observación (Opcional)
                </label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="Ej. Recepción pedido proveedor, merma por rotura, auditoría..."
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {/* Vista previa del resultado */}
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-xs flex items-center justify-between text-primary font-bold">
                <span>Stock resultante:</span>
                <span className="text-base">
                  {adjustType === "ADD" && `${adjustingItem.stock} + ${adjustQuantity} = ${adjustingItem.stock + adjustQuantity} unidades`}
                  {adjustType === "SUBTRACT" && `${adjustingItem.stock} - ${adjustQuantity} = ${Math.max(0, adjustingItem.stock - adjustQuantity)} unidades`}
                  {adjustType === "SET" && `${adjustQuantity} unidades`}
                </span>
              </div>

              {/* Botones */}
              <div className="pt-3 border-t border-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAdjustStockModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-border text-foreground/70 hover:bg-foreground/5 text-sm font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-primary/20 transition-all disabled:opacity-50"
                >
                  {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Aplicar Ajuste</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 3: CONFIRMACIÓN DE ELIMINACIÓN ================= */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="font-bold text-lg text-foreground">¿Eliminar artículo?</h3>
              <p className="text-sm text-foreground/60 mt-1">
                ¿Estás seguro de que deseas eliminar permanentemente{" "}
                <strong className="text-foreground">
                  #{deleteConfirmItem.id} - "{deleteConfirmItem.name}"
                </strong>?
              </p>
              {deleteConfirmItem.stock > 0 && (
                <p className="text-xs text-amber-400 mt-2 font-medium">
                  ⚠️ Atención: El artículo aún tiene {deleteConfirmItem.stock} unidades en stock.
                </p>
              )}
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmItem(null)}
                className="px-4 py-2.5 rounded-xl border border-border text-foreground/70 hover:bg-foreground/5 text-sm font-semibold transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteItem}
                disabled={isPending}
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-red-500/20 transition-all disabled:opacity-50"
              >
                {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Sí, Eliminar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
