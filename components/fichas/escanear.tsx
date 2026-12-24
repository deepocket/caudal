"use client";

import { useState } from "react";
import { ScanLine } from "lucide-react";
import { initialState } from "@/components/crm-demo/model";
import { Boton } from "@/components/fichas/piezas";
import { useScript } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

const boxes = initialState()
  .products.slice(0, 3)
  .map((product, i) => ({
    ref: product.ref,
    name: product.name,
    lot: product.lots[0].id,
    expiry: product.lots[0].expiry,
    // GTIN inventado, con el orden real del código GS1: (01) producto, (17) caducidad, (10) lote.
    gtin: `0081234567${["0012", "0019", "0026"][i]}`,
    pieces: [4, 9, 14][i],
  }));

const SIZE = 14;
/** Un dibujo con la forma de un DataMatrix: borde sólido abajo y a la izquierda. Distinto en cada caja. */
const matrix = (seed: number) =>
  Array.from({ length: SIZE * SIZE }, (_, i) => {
    const x = i % SIZE;
    const y = Math.floor(i / SIZE);
    if (x === 0 || y === SIZE - 1) return true;
    if (y === 0) return x % 2 === 0;
    if (x === SIZE - 1) return y % 2 === 1;
    return (x * (7 + seed) + y * 13 + x * y) % 5 < 2;
  });

const yymmdd = (date: string) => date.split("/").reverse().map((part) => part.slice(-2)).join("");

/** El teléfono lee la caja y llena el lote y la caducidad. */
export function Escanear() {
  // 0 buscando el código, 1 leído, 2 registrado
  const { ref, step, go, replay } = useScript(1, 2100);
  const [index, setIndex] = useState(0);
  const box = boxes[index];
  const read = step >= 1;
  const rows = [
    ["Producto", box.name],
    ["Lote", box.lot],
    ["Caduca", box.expiry],
  ];

  return (
    <div
      ref={ref}
      data-nosnippet
      className="hoja mx-auto -mb-14 w-full max-w-[290px] rounded-[2.4rem] border-[7px] border-foreground px-3.5 pt-3 pb-16 shadow-[0_24px_48px_-32px_rgb(31_58_29/0.55)] sm:-mb-16"
    >
      <span aria-hidden className="mx-auto block h-5 w-20 rounded-full bg-foreground" />
      <p className="mt-3 mb-2.5 text-center text-[15px] font-medium">Registrar lote</p>

      <div className="relative grid h-[136px] place-items-center overflow-hidden rounded-xl bg-foreground">
        <div key={box.ref} className="w-[196px] -rotate-3 animate-in rounded-md bg-[#f7f5ec] p-2.5 text-[#1f3a1d] duration-500 ease-salida zoom-in-90 slide-in-from-right-10">
          <p className="flex justify-between text-[10px] font-medium">
            <span>REF {box.ref}</span>
            <span>LOT {box.lot}</span>
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            <div aria-hidden className="grid size-[52px] shrink-0" style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }}>
              {matrix(index).map((on, i) => (
                <span key={i} className={on ? "bg-[#1f3a1d]" : undefined} />
              ))}
            </div>
            <p className="font-mono text-[9px] leading-[1.5]">
              (01) {box.gtin}
              <br />
              (17) {yymmdd(box.expiry)}
              <br />
              (10) {box.lot}
            </p>
          </div>
        </div>
        {read ? null : (
          <span aria-hidden className="absolute inset-x-5 top-6 h-0.5 rounded-full bg-yodo shadow-[0_0_14px_3px_rgb(241_207_142/0.65)] motion-safe:animate-[lectura_1.9s_ease-in-out_infinite]" />
        )}
        <span aria-hidden className={cn("absolute inset-2.5 rounded-lg border-2 transition-colors duration-300", read ? "border-menta" : "border-white/25")} />
      </div>

      <dl className="mt-2 divide-y text-sm">
        {rows.map(([label, value], i) => (
          <div key={label} className="flex min-h-9 items-center justify-between gap-3 py-1.5 leading-snug">
            <dt className="text-muted-foreground">{label}</dt>
            {read ? (
              <dd
                key={value}
                className="min-w-0 animate-in text-right font-medium text-balance duration-300 fade-in fill-mode-both slide-in-from-right-3 tabular-nums"
                style={{ animationDelay: `${i * 110}ms` }}
              >
                {value}
              </dd>
            ) : (
              <dd className="h-2 w-20 rounded-full bg-secondary"><span className="sr-only">Leyendo</span></dd>
            )}
          </div>
        ))}
      </dl>
      <div className="mt-2 grid">
        {step === 2 ? (
          <Boton
            onClick={() => {
              setIndex((index + 1) % boxes.length);
              replay();
            }}
          >
            <ScanLine aria-hidden /> Escanear otra caja
          </Boton>
        ) : (
          <Boton solid disabled={!read} onClick={() => go(2)}>
            {read ? "Registrar lote" : "Leyendo el código"}
          </Boton>
        )}
      </div>
      <p aria-live="polite" className="mt-2 h-5 text-center text-sm text-muted-foreground">
        {step === 2 ? `${box.pieces} piezas en el inventario` : ""}
      </p>
    </div>
  );
}
