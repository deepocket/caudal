"use client";

import { useState } from "react";
import { Check, Package } from "lucide-react";
import { Boton, Estado, Hoja } from "@/components/fichas/piezas";
import { useScript } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

// Las cinco piezas de la C-0771, cada una con el lote del que salió.
const lines = [
  { name: "Punta de radiofrecuencia 90°", lot: "L24A117", expiry: "31/01/2027", pieces: [0, 1] },
  { name: "Cuchilla de shaver 4.0 mm", lot: "L25C042", expiry: "31/03/2027", pieces: [2, 3] },
  { name: "Ancla de sutura 5.5 mm", lot: "L25B310", expiry: "29/02/2028", pieces: [4] },
];
const TOTAL = 5;

/** Toque cada pieza conforme sale: lo que falta queda a la vista. */
export function Entregar() {
  const { ref, step, go } = useScript(3, 700);
  const [own, setOwn] = useState<boolean[] | null>(null);
  const out = own ?? Array.from({ length: TOTAL }, (_, i) => i < step);
  const count = out.filter(Boolean).length;
  const set = (next: boolean[]) => {
    go(step);
    setOwn(next);
  };
  const status =
    count === 0
      ? { tone: "estado-inicial", label: "Por entregar" }
      : count < TOTAL
        ? { tone: "estado-curso", label: "Entrega parcial" }
        : { tone: "estado-completo", label: "Entregada" };

  return (
    <Hoja ref={ref}>
      <div className="flex items-baseline justify-between gap-3 px-4 pt-4 sm:px-5">
        <p className="text-[15px] font-medium">C-0771, Dr. Andrés Villaseñor</p>
        <Estado tone={status.tone}>{status.label}</Estado>
      </div>
      <ul className="mt-3 divide-y border-y px-4 sm:px-5">
        {lines.map((line) => (
          <li key={line.lot} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-[15px] leading-snug font-medium text-pretty">{line.name}</p>
              <p className="text-sm text-muted-foreground tabular-nums">Lote {line.lot}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              {line.pieces.map((piece, n) => (
                <button
                  key={piece}
                  type="button"
                  aria-pressed={out[piece]}
                  aria-label={`${line.name}, pieza ${n + 1}`}
                  onClick={() => set(out.map((value, i) => (i === piece ? !value : value)))}
                  className={cn(
                    "grid size-11 place-items-center rounded-lg border outline-none transition-[background-color,color,scale] duration-300 ease-salida focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-90",
                    out[piece] ? "border-foreground bg-foreground text-background" : "border-input hover:bg-muted",
                  )}
                >
                  {out[piece] ? (
                    <Check className="size-5 animate-in duration-300 ease-salida zoom-in-50" strokeWidth={1.75} aria-hidden />
                  ) : (
                    <Package className="size-5" strokeWidth={1.4} aria-hidden />
                  )}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-2 gap-4 border-b px-4 py-3 text-sm max-sm:hidden sm:px-5">
        <div>
          <dt className="text-muted-foreground">Guía</dt>
          <dd className="tabular-nums">7749 3310 2284</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Recibe</dt>
          <dd>Recepción</dd>
        </div>
      </dl>
      <div className="flex items-center gap-4 p-4 sm:px-5">
        <div className="min-w-0 flex-1">
          <p className="text-sm tabular-nums" aria-live="polite">
            {count === TOTAL ? "Salieron las 5 piezas" : `Salieron ${count} de ${TOTAL}, faltan ${TOTAL - count}`}
          </p>
          <span aria-hidden className="mt-2 block h-1.5 overflow-hidden rounded-full bg-secondary">
            <span
              className="block h-full origin-left rounded-full bg-foreground transition-transform duration-500 ease-salida"
              style={{ transform: `scaleX(${count / TOTAL})` }}
            />
          </span>
        </div>
        <Boton onClick={() => set(Array(TOTAL).fill(count < TOTAL))}>
          {count < TOTAL ? "Entregar todo" : "Empezar de nuevo"}
        </Boton>
      </div>
    </Hoja>
  );
}
