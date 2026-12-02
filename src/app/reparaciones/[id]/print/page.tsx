import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Smartphone, User as UserIcon, ShieldAlert, CheckSquare, Square } from "lucide-react";
import { PrintButton } from "@/components/PrintButton";
import { LocalTime } from "@/components/LocalTime";

export const dynamic = "force-dynamic";

export default async function PrintRepairTicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const resolvedParams = await params;
  const repairId = parseInt(resolvedParams.id, 10);
  if (isNaN(repairId)) return notFound();

  const repair = await prisma.repair.findUnique({
    where: { id: repairId },
    include: {
      branch: true,
      technician: true,
    },
  });

  if (!repair) return notFound();

  const estimated = repair.estimatedCost ?? 0;
  const finalAmount = repair.finalCost;

  return (
    <>
      <style>{`
        @media print {
          @page { size: letter; margin: 0.5cm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .page-break { page-break-before: always; break-before: page; }
        }
      `}</style>
      <div className="min-h-screen bg-neutral-100 p-4 sm:p-8 print:p-0 print:bg-white font-sans text-neutral-900 flex flex-col items-center gap-8 print:gap-0">
        {/* PÁGINA 1: FRENTE (HOJA CARTA A4) */}
        <div className="bg-white w-full max-w-4xl shadow-2xl print:shadow-none print:w-full print:max-w-full p-6 sm:p-8 relative flex flex-col justify-between print:min-h-[269mm]">
          <div>
            {/* Cabecera Corporativa IFIX */}
            <div className="flex justify-between items-start border-b-2 border-neutral-900 pb-6 mb-6">
              <div className="flex gap-4 items-center">
                <div className="w-20 h-20 flex items-center justify-center rounded-xl overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo.png"
                    alt="Logotipo IFIX"
                    className="w-full h-full object-contain object-center"
                  />
                </div>

                <div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900">
                    Taller de Reparación de Celulares
                  </h1>
                  <p className="text-[10px] text-neutral-500 font-semibold uppercase mt-1">
                    Sucursal: {repair.branch.name} • Tel: {repair.branch.phone || "Sin Tel"}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm font-bold text-neutral-500 uppercase tracking-widest">
                  ORDEN DE SERVICIO OFICIAL
                </p>
                <h2 className="text-4xl sm:text-5xl font-black text-neutral-900 mt-1">
                  #{repair.id.toString().padStart(5, "0")}
                </h2>
                <p className="text-xs font-mono text-neutral-500 mt-1">
                  Ticket: {repair.ticketNumber}
                </p>
                <p className="text-sm mt-2 font-mono bg-neutral-100 inline-block px-3 py-1 rounded">
                  Fecha: <LocalTime date={repair.createdAt} showDate={true} showTime={false} />
                </p>
              </div>
            </div>

            {/* 2 Columnas: Cliente vs Equipo */}
            <div className="grid grid-cols-2 gap-6 mb-4">
              {/* Cliente */}
              <div className="border border-neutral-200 p-4 rounded-xl bg-neutral-50 relative">
                <div className="absolute -top-3 left-4 bg-neutral-50 px-2 flex items-center gap-2 text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
                  <UserIcon className="w-3 h-3" /> Datos del Cliente
                </div>
                <p className="text-lg font-bold mt-1">{repair.customerName}</p>
                <div className="text-sm mt-3 space-y-1 font-mono text-neutral-600">
                  <p>
                    WhatsApp:{" "}
                    <span className="font-bold text-neutral-900">
                      {repair.customerPhone || "No proporcionado"}
                    </span>
                  </p>
                  {repair.customerEmail && <p>Correo: {repair.customerEmail}</p>}
                </div>
              </div>

              {/* Dictamen */}
              <div className="border border-neutral-200 p-4 rounded-xl relative">
                <div className="absolute -top-3 left-4 bg-white px-2 flex items-center gap-2 text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
                  <Smartphone className="w-3 h-3" /> Identificación Físico-Lógica
                </div>
                <p className="text-lg font-bold mt-1">
                  {repair.deviceBrand} <span className="font-light">{repair.deviceModel}</span>
                </p>

                <div className="grid grid-cols-2 gap-4 text-xs font-mono mt-4">
                  <div>
                    <span className="text-neutral-400 block mb-1">¿Llegó Encendido?:</span>
                    <span className="font-bold">{repair.isPoweredOn ? "SÍ" : "NO"}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 block mb-1">Clave / PIN:</span>
                    <span className="font-bold border border-neutral-200 px-2 py-0.5 rounded bg-neutral-100 tracking-widest">
                      {repair.devicePassword || "N/A"}
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-dashed border-neutral-200 flex justify-between">
                  <span className="text-xs font-bold flex gap-1 items-center">
                    {repair.isWet ? (
                      <CheckSquare className="w-4 h-4" />
                    ) : (
                      <Square className="w-4 h-4 text-neutral-300" />
                    )}{" "}
                    Ingreso Mojado
                  </span>
                  <span className="text-xs font-bold flex gap-1 items-center">
                    {repair.hasSim ? (
                      <CheckSquare className="w-4 h-4" />
                    ) : (
                      <Square className="w-4 h-4 text-neutral-300" />
                    )}{" "}
                    Trae SIM
                  </span>
                  <span className="text-xs font-bold flex gap-1 items-center">
                    {repair.hasCase ? (
                      <CheckSquare className="w-4 h-4" />
                    ) : (
                      <Square className="w-4 h-4 text-neutral-300" />
                    )}{" "}
                    Trae Funda
                  </span>
                </div>
              </div>
            </div>

            {/* Falla y Cotización */}
            <div className="border border-neutral-200 rounded-xl mb-4 overflow-hidden flex flex-col">
              <div className="p-3 px-4 bg-neutral-900 text-white flex justify-between items-center">
                <span className="text-[10px] uppercase tracking-widest font-bold opacity-80 flex gap-2 items-center">
                  <ShieldAlert className="w-3 h-3" /> Reporte de Condición del Equipo
                </span>
                <span className="text-[10px] opacity-70">
                  Atendió: {repair.technician?.name || "Ing. de Taller"}
                </span>
              </div>
              <div className="p-4 pb-6 text-xs leading-relaxed border-b border-neutral-200 min-h-[60px] whitespace-pre-line">
                {repair.problemDescription || "Sin descripción de falla registrada."}
                {repair.diagnosis && (
                  <div className="mt-3 pt-3 border-t border-dashed border-neutral-200">
                    <strong className="uppercase text-[10px] tracking-wider text-neutral-500 block mb-1">
                      Diagnóstico Técnico:
                    </strong>
                    {repair.diagnosis}
                  </div>
                )}
              </div>

              <div className="bg-neutral-50 p-4 flex justify-between items-end">
                <div className="text-[10px] text-neutral-500 font-mono">
                  Las cuotas incluyen IVA* y Piezas <br />
                  de refacción salvo aclaración.
                </div>
                <div className="w-60 space-y-1">
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-neutral-500">Valor Estimado:</span>
                    <span>${estimated.toFixed(2)} MXN</span>
                  </div>
                  {finalAmount !== null && finalAmount !== undefined && (
                    <div className="border-t border-neutral-300 my-2 pt-2 flex justify-between text-lg font-black">
                      <span>COSTO FINAL:</span>
                      <span>${finalAmount.toFixed(2)} MXN</span>
                    </div>
                  )}
                  {(finalAmount === null || finalAmount === undefined) && (
                    <div className="border-t border-neutral-300 my-2 pt-2 flex justify-between text-lg font-black">
                      <span>TOTAL ESTIMADO:</span>
                      <span>${estimated.toFixed(2)} MXN</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            {/* Leyenda de aceptación de términos al reverso */}
            <div className="text-center text-[11px] text-neutral-500 italic mb-6 px-6">
              Al firmar este documento, el cliente manifiesta su conformidad y acepta plenamente los
              Términos, Condiciones y Acuerdos de Compromiso Mutuo impresos al reverso de esta hoja.
            </div>

            {/* Cajas de Firmas */}
            <div className="grid grid-cols-2 gap-16 px-12 pb-4">
              <div className="flex flex-col items-center justify-end">
                <div className="w-full border-t border-neutral-900 pt-2 text-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-neutral-900">
                    Firma Cliente Enterado
                  </p>
                  <p className="text-[10px] text-neutral-400 mt-1">
                    Autorizo Reparación (Ingreso de la Hoja)
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center justify-end">
                <div className="w-full border-t-2 border-neutral-900 border-dashed pt-2 text-center text-neutral-400 opacity-80">
                  <p className="text-xs font-bold uppercase tracking-widest">
                    Firma Cliente Entregado
                  </p>
                  <p className="text-[10px] mt-1">
                    Recibí a mi total satisfacción (Salida del Taller)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PÁGINA 2: REVERSO (Términos y Condiciones) */}
        <div className="bg-white w-full max-w-4xl shadow-2xl print:shadow-none print:w-full print:max-w-full p-8 sm:p-12 relative page-break flex flex-col justify-between mt-8 print:mt-0 print:min-h-[269mm] border-2 border-dashed border-neutral-200 print:border-none rounded-2xl print:rounded-none">
          <div>
            <div className="text-center border-b-2 border-neutral-900 pb-4 mb-6">
              <h2 className="text-xl font-bold tracking-wider text-neutral-900 uppercase">
                Términos, Condiciones y Acuerdos de Compromiso Mutuo
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                IFIX - Taller de Reparación de Celulares
              </p>
            </div>

            <div className="space-y-6 text-sm text-neutral-700 leading-relaxed text-justify">
              <p>
                <strong className="text-neutral-900 block mb-1">
                  1. Diagnóstico y Revisión:
                </strong>
                Todo diagnóstico inicial o revisión física por parte del laboratorio que no
                desemboque en una reparación, generará un costo base por Apertura. Nos reservamos el
                derecho de retener el equipo hasta liquidar este honorario. Si la reparación se
                aprueba, la revisión va cubierta.
              </p>
              <p>
                <strong className="text-neutral-900 block mb-1">
                  2. Garantía de Refacciones:
                </strong>
                Toda refacción técnica instalada (Display OLED, Puertos de Carga, Microchips)
                incluye 30 DÍAS NATURALES de garantía. En pantallas de tecnología Incell o LCD, la
                garantía es de únicamente 15 DÍAS NATURALES. La garantía cubre exclusivamente la
                pieza sustituida contra defectos de fábrica; no aplica en reparaciones de software o
                sistemas lógicos.
              </p>
              <p>
                <strong className="text-neutral-900 block mb-1">
                  3. Deslinde de Responsabilidad y Equipos Mojados:
                </strong>
                IFIX y su planilla técnica se deslindan rotundamente de cualquier problema que surja
                a raíz de un daño preexistente en el equipo de la marca (Ej. Tarjetas lógicas
                oxidadas, daños por agua preexistentes no estipulados por el cliente, cortos masivos
                en la placa). CUALQUIER EQUIPO DECLARADO &quot;MOJADO&quot; PIERDE TOTALMENTE
                DERECHO A GARANTÍA debido a la corrosión indetectable.
              </p>
              <p>
                <strong className="text-neutral-900 block mb-1">
                  4. Plazos de Entrega y Abandono:
                </strong>
                Es OBLIGACIÓN del propietario presentar esta orden de servicio física al momento de
                reclamar el equipo. Después de 30 días de haberse notificado de haberse reparado el
                equipo, causará pensión de $15 pesos diarios. Tras 60 días, la empresa procederá al
                desarme para recuperar inversión de piezas.
              </p>
            </div>
          </div>

          <div className="mt-12 text-center text-[10px] text-neutral-400 font-mono">
            Documento de validez legal para el taller IFIX y sus clientes. Conservar para cualquier
            aclaración o reclamo de garantía.
          </div>
        </div>

        {/* Botones de Acción */}
        <div className="fixed top-6 right-6 flex flex-col gap-3 print:hidden z-50 shadow-2xl">
          <PrintButton />
          <Link
            href="/reparaciones"
            className="bg-white text-neutral-900 px-8 py-3 hover:bg-neutral-100 rounded-xl font-bold tracking-widest text-sm uppercase text-center cursor-pointer border-2 border-neutral-200 transition-transform active:scale-95"
          >
            Volver a Reparaciones
          </Link>
        </div>
      </div>
    </>
  );
}
