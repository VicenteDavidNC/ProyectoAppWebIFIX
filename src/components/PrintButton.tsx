"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="bg-neutral-900 text-white px-8 py-4 shadow-2xl hover:bg-neutral-800 rounded-2xl font-black tracking-widest text-lg uppercase transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer border-2 border-transparent"
    >
      Mandar a Imprimir
    </button>
  );
}
