"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Search, Plus, Minus, Trash2, CheckCircle, AlertCircle, Loader2, MapPin, RotateCcw, X } from "lucide-react";
import { createSaleAction, cancelSaleAction, cancelSaleItemAction, type CartItem } from "@/actions/sales";

type InventoryItem = {
  id: number;
  name: string;
  sku: string | null;
  price: number;
  stock: number;
  category: string;
};

type SaleTodayItem = {
  id: number;
  inventoryItemId: number;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  inventoryItem: { name: string };
};

type SaleToday = {
  id: number;
  total: number;
  createdAt: Date;
  user: { name: string | null };
  items: SaleTodayItem[];
};

type Branch = {
  id: number;
  name: string;
};

type Props = {
  inventory: InventoryItem[];
  salesToday: SaleToday[];
  branchId: number;
  branchName: string;
  branches: Branch[];
};

export function POSView({ inventory, salesToday, branchId, branchName, branches }: Props) {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<{ type: "ok" | "error"; msg: string } | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{ type: "sale" | "item"; id: number } | null>(null);

  const filtered = useMemo(
    () =>
      inventory.filter(
        (i) =>
          i.name.toLowerCase().includes(search.toLowerCase()) ||
          (i.sku && i.sku.toLowerCase().includes(search.toLowerCase()))
      ),
    [inventory, search]
  );

  const total = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const totalHoy = salesToday.reduce((s, v) => s + v.total, 0);

  function addToCart(item: InventoryItem) {
    setCart((prev) => {
      const existing = prev.find((c) => c.inventoryItemId === item.id);
      if (existing) {
        if (existing.quantity >= item.stock) return prev;
        return prev.map((c) =>
          c.inventoryItemId === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { inventoryItemId: item.id, name: item.name, quantity: 1, unitPrice: item.price }];
    });
  }

  function changeQty(id: number, delta: number, maxStock: number) {
    setCart((prev) =>
      prev
        .map((c) =>
          c.inventoryItemId === id
            ? { ...c, quantity: Math.min(Math.max(c.quantity + delta, 1), maxStock) }
            : c
        )
        .filter((c) => c.quantity > 0)
    );
  }

  function removeFromCart(id: number) {
    setCart((prev) => prev.filter((c) => c.inventoryItemId !== id));
  }

  function showToast(type: "ok" | "error", msg: string) {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  }

  function handleBranchChange(newBranchId: string) {
    setCart([]);
    setSearch("");
    router.push(`/ventas?branchId=${newBranchId}`);
  }

  function handleVenta() {
    if (cart.length === 0) return;
    startTransition(async () => {
      try {
        await createSaleAction(cart, branchId);
        setCart([]);
        setSearch("");
        router.refresh();
        showToast("ok", `Venta registrada — Total: $${total.toFixed(2)}`);
      } catch (e: unknown) {
        showToast("error", e instanceof Error ? e.message : "Error al registrar la venta");
      }
    });
  }

  function handleCancelSale(saleId: number) {
    startTransition(async () => {
      try {
        await cancelSaleAction(saleId);
        setConfirmTarget(null);
        router.refresh();
        showToast("ok", `Venta #${saleId} cancelada y stock restaurado.`);
      } catch (e: unknown) {
        showToast("error", e instanceof Error ? e.message : "Error al cancelar la venta");
      }
    });
  }

  function handleCancelSaleItem(itemId: number) {
    startTransition(async () => {
      try {
        const res = await cancelSaleItemAction(itemId);
        setConfirmTarget(null);
        router.refresh();
        showToast(
          "ok",
          res.saleDeleted
            ? `Producto "${res.itemName}" devuelto (+${res.quantity} al stock) y venta eliminada.`
            : `Producto "${res.itemName}" cancelado (+${res.quantity} al stock).`
        );
      } catch (e: unknown) {
        showToast("error", e instanceof Error ? e.message : "Error al cancelar el producto");
      }
    });
  }

  return (
    <div className="relative">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${
            toast.type === "ok"
              ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
              : "bg-red-500/20 border border-red-500/40 text-red-300"
          }`}
        >
          {toast.type === "ok" ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Caja de Ventas</h1>
          <p className="text-xs text-foreground/50 flex items-center gap-1.5 mt-1">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            Mostrando productos exclusivos de: <strong className="text-foreground">{branchName}</strong>
          </p>
        </div>

        {branches.length > 1 && (
          <div className="flex items-center gap-2">
            <label htmlFor="pos-branch" className="text-xs font-semibold text-foreground/60">
              Sucursal:
            </label>
            <select
              id="pos-branch"
              value={branchId}
              onChange={(e) => handleBranchChange(e.target.value)}
              className="px-3 py-2 bg-card border border-border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* ── Columna izquierda: catálogo ── */}
        <div className="xl:col-span-3 flex flex-col gap-4">
          {/* Búsqueda */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Buscar artículo en ${branchName} por nombre o SKU...`}
              className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {/* Grid de artículos */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[55vh] overflow-y-auto pr-1">
            {filtered.length === 0 && (
              <p className="col-span-3 text-center text-foreground/40 text-sm py-10">
                {inventory.length === 0
                  ? `No hay productos registrados en ${branchName}`
                  : "No se encontraron artículos"}
              </p>
            )}
            {filtered.map((item) => {
              const inCart = cart.find((c) => c.inventoryItemId === item.id);
              const agotado = item.stock === 0;
              return (
                <button
                  key={item.id}
                  onClick={() => !agotado && addToCart(item)}
                  disabled={agotado}
                  className={`bg-card border rounded-xl p-3 text-left transition-all ${
                    agotado
                      ? "border-border opacity-40 cursor-not-allowed"
                      : inCart
                      ? "border-primary/60 ring-1 ring-primary/30 hover:border-primary"
                      : "border-border hover:border-primary/50 hover:bg-primary/5"
                  }`}
                >
                  <p className="text-xs text-foreground/40 font-mono mb-1 truncate">
                    {item.sku || item.category}
                  </p>
                  <p className="text-sm font-semibold truncate">{item.name}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-primary font-bold">${item.price.toFixed(2)}</span>
                    <span className={`text-xs ${item.stock <= 3 ? "text-amber-400" : "text-foreground/40"}`}>
                      {item.stock} en stock
                    </span>
                  </div>
                  {inCart && (
                    <div className="mt-1.5 text-xs text-primary font-medium">
                      ✓ {inCart.quantity} en carrito
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Columna derecha: carrito + historial ── */}
        <div className="xl:col-span-2 flex flex-col gap-4">
          {/* Carrito */}
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-primary" />
              <h2 className="font-semibold">Carrito</h2>
              {cart.length > 0 && (
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-medium">
                    {cart.length} artículo{cart.length !== 1 ? "s" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className="text-xs text-red-400/80 hover:text-red-400 font-medium transition-colors cursor-pointer"
                  >
                    Vaciar
                  </button>
                </div>
              )}
            </div>

            {cart.length === 0 ? (
              <p className="text-foreground/30 text-sm text-center py-6">
                Selecciona artículos del catálogo
              </p>
            ) : (
              <ul className="space-y-2 max-h-52 overflow-y-auto">
                {cart.map((item) => {
                  const invItem = inventory.find((i) => i.id === item.inventoryItemId);
                  return (
                    <li
                      key={item.inventoryItemId}
                      className="flex items-center gap-2 text-sm"
                    >
                      <span className="flex-1 truncate">{item.name}</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => changeQty(item.inventoryItemId, -1, invItem?.stock ?? 99)}
                          className="w-6 h-6 rounded-lg bg-border hover:bg-primary/20 flex items-center justify-center transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono font-bold text-xs">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => changeQty(item.inventoryItemId, 1, invItem?.stock ?? 99)}
                          className="w-6 h-6 rounded-lg bg-border hover:bg-primary/20 flex items-center justify-center transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="w-16 text-right font-mono text-xs text-foreground/60">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.inventoryItemId)}
                        className="text-red-400/60 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Total y botón */}
            <div className="border-t border-border pt-3 mt-1">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-foreground/50">Total</span>
                <span className="text-xl font-black text-primary">${total.toFixed(2)}</span>
              </div>
              <button
                onClick={handleVenta}
                disabled={cart.length === 0 || isPending}
                className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold py-2.5 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Registrando...</>
                ) : (
                  "Registrar Venta"
                )}
              </button>
            </div>
          </div>

          {/* Ventas de hoy */}
          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-sm">Ventas de Hoy ({branchName})</h2>
              <span className="text-primary font-bold text-sm">${totalHoy.toFixed(2)}</span>
            </div>
            {salesToday.length === 0 ? (
              <p className="text-foreground/30 text-xs text-center py-4">Sin ventas hoy</p>
            ) : (
              <ul className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {salesToday.map((venta) => {
                  const isConfirmingSale = confirmTarget?.type === "sale" && confirmTarget.id === venta.id;
                  return (
                    <li key={venta.id} className="text-xs border border-border rounded-xl p-2.5 space-y-2 bg-background/40">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-foreground/60 truncate">
                          <span className="font-mono font-bold text-foreground/80">#{venta.id}</span>
                          {" · "}
                          {new Date(venta.createdAt).toLocaleTimeString("es-MX", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {" · "}
                          {venta.user.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold text-primary">${venta.total.toFixed(2)}</span>
                          {!isConfirmingSale ? (
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => setConfirmTarget({ type: "sale", id: venta.id })}
                              title="Cancelar venta completa y devolver stock"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-[10px] font-semibold transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Cancelar venta
                            </button>
                          ) : (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => handleCancelSale(venta.id)}
                                className="px-2 py-1 rounded-lg bg-red-500 text-white hover:bg-red-600 text-[10px] font-bold transition-colors cursor-pointer disabled:opacity-40"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => setConfirmTarget(null)}
                                className="px-1.5 py-1 rounded-lg border border-border text-foreground/60 hover:text-foreground text-[10px] transition-colors cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Desglose de productos cobrados con opción de cancelar producto individual */}
                      <ul className="space-y-1 pt-1 border-t border-border/60">
                        {venta.items.map((item) => {
                          const isConfirmingItem = confirmTarget?.type === "item" && confirmTarget.id === item.id;
                          return (
                            <li key={item.id} className="flex items-center justify-between gap-2 text-[11px] text-foreground/60">
                              <span className="truncate">
                                <span className="font-mono font-semibold text-foreground/80">{item.quantity}x</span>{" "}
                                {item.inventoryItem.name}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-mono">${item.subtotal.toFixed(2)}</span>
                                {!isConfirmingItem ? (
                                  <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() => setConfirmTarget({ type: "item", id: item.id })}
                                    title="Cancelar este producto y devolver su stock"
                                    className="p-0.5 rounded text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-40"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={isPending}
                                      onClick={() => handleCancelSaleItem(item.id)}
                                      className="px-1.5 py-0.5 rounded bg-red-500 text-white hover:bg-red-600 text-[10px] font-bold cursor-pointer disabled:opacity-40"
                                    >
                                      Quitar
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isPending}
                                      onClick={() => setConfirmTarget(null)}
                                      className="px-1 py-0.5 rounded border border-border text-foreground/60 text-[10px] cursor-pointer"
                                    >
                                      No
                                    </button>
                                  </div>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
