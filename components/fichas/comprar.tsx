"use client";

import { useId, useState } from "react";
import { Estado, Hoja, Monto, money } from "@/components/fichas/piezas";
import { useScript } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

// La INV-20418 que ya está en Compras dentro del demo: 1,980 dólares.
const lines = [
  { original: "RF Ablation Probe 90°", name: "Punta de radiofrecuencia 90°", lot: "L25F208", qty: 12, usd: 97 },
  { original: "Shaver Blade 4.0 mm", name: "Cuchilla de shaver 4.0 mm", lot: "L26A015", qty: 8, usd: 45 },
  { original: "Suture Anchor 5.5 mm", name: "Ancla de sutura 5.5 mm", lot: "L25B310", qty: 5, usd: 91.2 },
];
const totalUsd = lines.reduce((sum, line) => sum + line.qty * line.usd, 0);
const MIN = 16;
const MAX = 21;

// El título de la ficha es neutro a propósito: el ejemplo no dice dónde compra nadie.
/** Una factura en inglés y en dólares: se traduce sola y usted mueve el tipo de cambio. */
export function Comprar() {
  const { ref, step } = useScript(lines.length, 900);
  const [rate, setRate] = useState(18.5);
  const id = useId();
  const done = step >= lines.length;

  return (
    <Hoja ref={ref}>
      <div className="flex items-baseline justify-between gap-3 px-4 pt-4 sm:px-5">
        <p className="text-[15px] font-medium">Factura INV-20418.pdf</p>
        <Estado tone={done ? "estado-completo" : "estado-curso"}>{done ? "Leída" : "Leyendo"}</Estado>
      </div>
      <ul className="mt-3 divide-y border-y px-4 sm:px-5">
        {lines.map((line, i) => {
          const read = step > i;
          return (
            <li key={line.lot} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
              <div className="min-w-0">
                <p className="relative text-[15px] leading-snug font-medium">
                  <span className={cn("block text-balance transition-[opacity,translate] duration-500 ease-salida", !read && "translate-y-2 opacity-0")}>
                    {line.name}
                  </span>
                  <span aria-hidden={read} className={cn("absolute inset-0 transition-[opacity,translate] duration-500 ease-salida", read && "-translate-y-2 opacity-0")}>
                    {line.original}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  <span className="whitespace-nowrap">
                    {line.qty} pz, US{money(line.usd)}
                    <span className={cn("max-sm:hidden", !read && "opacity-0")}>,</span>
                  </span>{" "}
                  <span className={cn("whitespace-nowrap transition-opacity duration-500", !read && "opacity-0")}>lote {line.lot}</span>
                </p>
              </div>
              <p className={cn("text-right text-[15px] transition-opacity duration-500", !read && "opacity-0")}>
                <Monto value={line.qty * line.usd * rate} />
              </p>
            </li>
          );
        })}
      </ul>
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <p className="text-sm text-muted-foreground tabular-nums">US{money(totalUsd)} a {money(rate)}</p>
          <p className="font-display text-[2.25rem] leading-none font-light tracking-[-0.03em]">
            <Monto value={totalUsd * rate} />
          </p>
        </div>
        <label htmlFor={id} className="mt-4 block text-sm font-medium">
          Mueva el tipo de cambio
        </label>
        <input
          id={id}
          type="range"
          min={MIN}
          max={MAX}
          step={0.05}
          value={rate}
          onChange={(event) => setRate(Number(event.target.value))}
          aria-valuetext={`${money(rate)} por dólar`}
          className="deslizador mt-1 h-10 w-full cursor-grab active:cursor-grabbing"
          style={{ "--avance": `${((rate - MIN) / (MAX - MIN)) * 100}%` } as React.CSSProperties}
        />
      </div>
    </Hoja>
  );
}
