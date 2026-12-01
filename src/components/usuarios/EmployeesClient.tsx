"use client";

import React, { useState, useTransition } from "react";
import {
  Users,
  Plus,
  Search,
  Settings,
  Trash2,
  X,
  Shield,
  MapPin,
  Phone,
  Building,
  Loader2,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import {
  EmployeeData,
  createUserAction,
  updateUserAction,
  deleteUserAction,
} from "@/actions/users";

interface Props {
  initialEmployees: EmployeeData[];
  branches: { id: number; name: string }[];
  isAdmin: boolean;
}

export function EmployeesClient({ initialEmployees, branches, isAdmin }: Props) {
  const [employees, setEmployees] = useState<EmployeeData[]>(initialEmployees);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [branchFilter, setBranchFilter] = useState("ALL");

  // Estados de Modales
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeData | null>(null);

  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filtrado reactivo
  const filteredEmployees = employees.filter((emp) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      emp.name.toLowerCase().includes(q) ||
      emp.email.toLowerCase().includes(q) ||
      (emp.phone && emp.phone.includes(q));

    const matchesRole = roleFilter === "ALL" || emp.role === roleFilter;
    const matchesBranch =
      branchFilter === "ALL" ||
      (emp.branchName && emp.branchName === branchFilter);

    return matchesSearch && matchesRole && matchesBranch;
  });

  // Métricas
  const totalCount = employees.length;
  const adminCount = employees.filter((e) => e.role === "ADMIN").length;
  const staffCount = employees.filter((e) => e.role !== "ADMIN").length;

  // Manejador: Crear Empleado (Solo Administrador)
  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAdmin) return;
    setErrorMessage(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await createUserAction(formData);
      if (res.success) {
        if (res.user) {
          setEmployees([res.user as EmployeeData, ...employees]);
        } else {
          const newEmp: EmployeeData = {
            id: Date.now(),
            name: formData.get("name") as string,
            email: formData.get("email") as string,
            phone: (formData.get("phone") as string) || null,
            address: (formData.get("address") as string) || null,
            role: (formData.get("role") as string) || "RECEPTIONIST",
            branchName:
              branches.find((b) => String(b.id) === formData.get("branchId"))?.name ||
              branches[0]?.name || "Sucursal Centro",
            branchId: parseInt(formData.get("branchId") as string) || branches[0]?.id || 1,
          };
          setEmployees([newEmp, ...employees]);
        }
        setIsNewOpen(false);
        form.reset();
      } else {
        setErrorMessage(res.error || "Error al registrar");
      }
    });
  };

  // Manejador: Editar Empleado (Solo Administrador)
  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAdmin || !selectedEmployee) return;
    setErrorMessage(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await updateUserAction(selectedEmployee.id, formData);
      if (res.success) {
        const branchId = parseInt(formData.get("branchId") as string);
        const branchName =
          branches.find((b) => b.id === branchId)?.name ||
          selectedEmployee.branchName;

        const rawRole = (formData.get("role") as string) || selectedEmployee.role;
        const normalizedRole = rawRole === "MANAGER" ? "ADMIN" : rawRole;

        setEmployees(
          employees.map((emp) =>
            emp.id === selectedEmployee.id
              ? {
                  ...emp,
                  name: formData.get("name") as string,
                  email: formData.get("email") as string,
                  phone: (formData.get("phone") as string) || null,
                  address: (formData.get("address") as string) || null,
                  role: normalizedRole,
                  branchId,
                  branchName,
                }
              : emp
          )
        );
        setIsEditOpen(false);
        setSelectedEmployee(null);
      } else {
        setErrorMessage(res.error || "Error al actualizar");
      }
    });
  };

  // Manejador: Eliminar Empleado (Solo Administrador)
  const handleDelete = async (id: number, name: string) => {
    if (!isAdmin) return;
    if (confirm(`¿Estás seguro de eliminar a ${name}?`)) {
      setErrorMessage(null);
      startTransition(async () => {
        const res = await deleteUserAction(id);
        if (res.success) {
          setEmployees(employees.filter((e) => e.id !== id));
        } else {
          setErrorMessage(res.error || "No se pudo eliminar el empleado.");
        }
      });
    }
  };

  const openEdit = (emp: EmployeeData) => {
    if (!isAdmin) return;
    setSelectedEmployee(emp);
    setErrorMessage(null);
    setIsEditOpen(true);
  };

  const getRoleBadge = (role: string) => {
    if (role === "ADMIN") {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#fdf2f8] text-[#be185d] border border-[#fbcfe8]">
          Administrador
        </span>
      );
    }
    if (role === "TECHNICIAN") {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]">
          Técnico
        </span>
      );
    }
    if (role === "MANAGER") {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]">
          Encargado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#fffbeb] text-[#b45309] border border-[#fde68a]">
        Cajero / Recepción
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Encabezado Superior */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            Gestión de Personal
          </h1>
          <p className="text-sm text-foreground/60">
            Control de acceso, colaboradores y asignación de sucursales (CU-08)
          </p>
        </div>

        {isAdmin ? (
          <button
            onClick={() => {
              setErrorMessage(null);
              setIsNewOpen(true);
            }}
            className="bg-primary hover:bg-primary-hover active:scale-95 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-primary/20 transition-all flex items-center gap-2 cursor-pointer w-fit"
          >
            <Plus className="w-4 h-4" />
            <span>+ Nuevo Empleado</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold w-fit">
            <Shield className="w-3.5 h-3.5" />
            <span>Solo lectura · Gestión exclusiva del Administrador</span>
          </div>
        )}
      </div>

      {errorMessage && !isNewOpen && !isEditOpen && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-red-400/60 hover:text-red-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tarjetas de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card p-5 rounded-2xl border border-border shadow-xs">
          <div className="flex items-center justify-between text-foreground/50 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Colaboradores
            </span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <p className="text-3xl font-black text-foreground">{totalCount}</p>
          <span className="text-xs text-foreground/50">Activos en plataforma</span>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border shadow-xs">
          <div className="flex items-center justify-between text-foreground/50 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">
              Administradores
            </span>
            <Shield className="w-4 h-4 text-pink-500" />
          </div>
          <p className="text-3xl font-black text-pink-600">{adminCount}</p>
          <span className="text-xs text-foreground/50">Acceso total al sistema</span>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border shadow-xs">
          <div className="flex items-center justify-between text-foreground/50 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">
              Técnicos / Cajeros
            </span>
            <Building className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-black text-amber-600">{staffCount}</p>
          <span className="text-xs text-foreground/50">Operación en sucursal</span>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border shadow-xs">
          <div className="flex items-center justify-between text-foreground/50 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">
              Sucursales
            </span>
            <MapPin className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-3xl font-black text-blue-600">{branches.length}</p>
          <span className="text-xs text-foreground/50">Puntos de atención</span>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="bg-card p-4 rounded-2xl border border-border shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, usuario o teléfono..."
            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all placeholder-foreground/30"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Filtro Rol */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-background border border-border rounded-xl text-xs font-semibold text-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
          >
            <option value="ALL">Todos los Roles</option>
            <option value="ADMIN">Administrador</option>
            <option value="TECHNICIAN">Técnico</option>
            <option value="RECEPTIONIST">Cajero / Recepción</option>
          </select>

          {/* Filtro Sucursal */}
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="px-3 py-2 bg-background border border-border rounded-xl text-xs font-semibold text-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
          >
            <option value="ALL">Todas las Sucursales</option>
            {branches.map((b) => (
              <option key={b.id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla de Empleados (Figma Fig. 7 y Web Oficial) */}
      <div className="bg-card rounded-2xl border border-border shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-foreground/5 border-b border-border text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
                <th className="py-3.5 px-6">Empleado</th>
                <th className="py-3.5 px-6">Usuario / Acceso</th>
                <th className="py-3.5 px-6">Ubicación Asignada</th>
                <th className="py-3.5 px-6">Permisos de Sistema</th>
                {isAdmin && <th className="py-3.5 px-6 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 5 : 4}
                    className="py-12 text-center text-foreground/40 text-sm"
                  >
                    No se encontraron colaboradores que coincidan con la búsqueda.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr
                    key={emp.id}
                    className="hover:bg-foreground/5 transition-colors"
                  >
                    <td className="py-4 px-6 font-semibold text-foreground flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-xs text-primary">
                        {emp.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-foreground">{emp.name}</p>
                        <p className="text-xs text-foreground/50 font-normal flex items-center gap-1">
                          <Phone className="w-3 h-3 text-foreground/40" />
                          {emp.phone || "Sin teléfono"}
                        </p>
                      </div>
                    </td>

                    <td className="py-4 px-6 font-mono text-xs text-foreground/80">
                      {emp.email}
                    </td>

                    <td className="py-4 px-6 text-foreground/80">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                        <MapPin className="w-3.5 h-3.5 text-foreground/40" />
                        {emp.branchName || "Sin sucursal"}
                      </span>
                    </td>

                    <td className="py-4 px-6">{getRoleBadge(emp.role)}</td>

                    {isAdmin && (
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEdit(emp)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/20 rounded-xl transition-colors cursor-pointer"
                          >
                            <Settings className="w-3.5 h-3.5" />
                            <span>Configurar</span>
                          </button>
                          <button
                            onClick={() => handleDelete(emp.id, emp.name)}
                            title="Eliminar Empleado"
                            className="p-1.5 text-foreground/40 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ==================== MODAL: REGISTRAR EMPLEADO (FIGMA FIG. 8) ==================== */}
      {isAdmin && isNewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-card rounded-3xl border border-border shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Cabecera Modal */}
            <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-foreground/5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-sm">
                  +
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base">
                    Registrar Nuevo Empleado
                  </h3>
                  <p className="text-xs text-foreground/50">
                    Completa los 7 campos para darlo de alta en el sistema
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewOpen(false)}
                className="text-foreground/40 hover:text-foreground p-1.5 rounded-full hover:bg-border/50 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mx-6 mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Formulario */}
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  Nombre Completo *
                </label>
                <input
                  required
                  name="name"
                  type="text"
                  placeholder="Ej. Juan Pérez García"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Usuario (Para Iniciar Sesión) *
                  </label>
                  <input
                    required
                    name="email"
                    type="text"
                    placeholder="ej. juan.cajero"
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Teléfono Móvil
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    placeholder="322 123 4567"
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  Dirección del Taller / Negocio (Opcional)
                </label>
                <input
                  name="address"
                  type="text"
                  placeholder="Ej. Av. México #1245, Col. Centro"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  Clave de Seguridad (Contraseña) *
                </label>
                <input
                  required
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Permisos en Sistema *
                  </label>
                  <select
                    required
                    name="role"
                    defaultValue="RECEPTIONIST"
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground cursor-pointer"
                  >
                    <option value="RECEPTIONIST">Cajero / Recepción</option>
                    <option value="TECHNICIAN">Técnico</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Sucursal Asignada *
                  </label>
                  <select
                    required
                    name="branchId"
                    defaultValue={branches[0]?.id || 1}
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground cursor-pointer"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsNewOpen(false)}
                  className="px-4 py-2.5 border border-border text-foreground/70 rounded-xl text-sm font-semibold hover:bg-border/30 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-sm font-semibold shadow-md shadow-primary/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <span>Guardar Empleado</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: EDITAR EMPLEADO (CONFIGURAR) ==================== */}
      {isAdmin && isEditOpen && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-card rounded-3xl border border-border shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Cabecera */}
            <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-foreground/5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Settings className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base">
                    Editar Empleado
                  </h3>
                  <p className="text-xs text-foreground/50">
                    Modifica los datos del colaborador o restablece su acceso
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="text-foreground/40 hover:text-foreground p-1.5 rounded-full hover:bg-border/50 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mx-6 mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Formulario de Edición */}
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  Nombre Completo *
                </label>
                <input
                  required
                  name="name"
                  defaultValue={selectedEmployee.name}
                  type="text"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Usuario (Acceso) *
                  </label>
                  <input
                    required
                    name="email"
                    defaultValue={selectedEmployee.email}
                    type="text"
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Teléfono Móvil
                  </label>
                  <input
                    name="phone"
                    defaultValue={selectedEmployee.phone || ""}
                    type="tel"
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                  Dirección del Taller / Negocio
                </label>
                <input
                  name="address"
                  defaultValue={selectedEmployee.address || ""}
                  type="text"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                />
              </div>

              {/* Cuadro Especial Naranja de Seguridad (Idéntico a la web oficial) */}
              <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/30">
                <div className="flex items-center gap-1.5 mb-1 text-amber-600 dark:text-amber-400">
                  <KeyRound className="w-3.5 h-3.5" />
                  <label className="block text-xs font-bold uppercase tracking-wider">
                    Nueva Contraseña (Opcional)
                  </label>
                </div>
                <input
                  name="password"
                  type="password"
                  placeholder="Solo si requiere reseteo..."
                  className="w-full px-3.5 py-2 bg-background border border-amber-500/30 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/40 text-foreground mb-1"
                />
                <p className="text-[11px] text-amber-600/80 dark:text-amber-400/80">
                  Si dejas este campo vacío, la contraseña actual se mantendrá intacta.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Permisos en Sistema *
                  </label>
                  <select
                    required
                    name="role"
                    defaultValue={selectedEmployee.role}
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground cursor-pointer"
                  >
                    <option value="RECEPTIONIST">Cajero / Recepción</option>
                    <option value="TECHNICIAN">Técnico</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/70 uppercase tracking-wider mb-1">
                    Sucursal Asignada *
                  </label>
                  <select
                    required
                    name="branchId"
                    defaultValue={selectedEmployee.branchId || branches[0]?.id || 1}
                    className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground cursor-pointer"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2.5 border border-border text-foreground/70 rounded-xl text-sm font-semibold hover:bg-border/30 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-sm font-semibold shadow-md shadow-primary/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Actualizando...</span>
                    </>
                  ) : (
                    <span>Actualizar Información</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
