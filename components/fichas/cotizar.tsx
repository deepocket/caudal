"use client";

import { useState } from "react";
import { Minus, Plus, Send } from "lucide-react";
import { initialState } from "@/components/crm-demo/model";
import { Boton, Estado, Hoja, Monto, money } from "@/components/fichas/piezas";
import { useScript } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

const products = initialState().products.slice(0, 6);
// La cotización se arma sola la primera vez: la misma C-0771 del demo.
const script = [
  [0, 0, 0, 0, 0, 0],
  [2, 0, 0, 0, 0, 0],
  [2, 2, 0, 0, 0, 0],
  [2, 2, 1, 0, 0, 0],
];

const stepClass =
  "grid size-10 place-items-center rounded-md border border-input outline-none transition-[background-color,scale] hover:bg-muted active:scale-95 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35";

/** Arme una cotización: las piezas suben y bajan, el total rueda. */
export function Cotizar() {
  const { ref, step, go } = useScript(script.length - 1, 750);
  const [own, setOwn] = useState<number[] | null>(null);
  const [sent, setSent] = useState(false);
  const quantities = own ?? script[step];
  const subtotal = products.reduce((sum, product, i) => sum + product.price * quantities[i], 0);
  const pieces = quantities.reduce((sum, n) => sum + n, 0);

  function change(index: number, by: number) {
    go(step);
    setSent(false);
    setOwn(quantities.map((n, i) => (i === index ? Math.max(0, n + by) : n)));
  }

  return (
    <Hoja ref={ref} className="grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
      <ul className="divide-y px-4 sm:px-5">
        {products.map((product, i) => (
          // En celular bastan tres renglones: la ficha cabe completa en la pantalla.
          <li key={product.ref} className={cn("flex items-center justify-between gap-3 py-3", i > 2 && "max-lg:hidden")}>
            <div className="min-w-0">
              <p className="text-[15px] leading-snug font-medium text-pretty">{product.name}</p>
              <p className="text-sm text-muted-foreground tabular-nums">{money(product.price)}</p>
            </div>
            <div className="flex shrink-0 items-center" role="group" aria-label={`Piezas de ${product.name}`}>
              <button type="button" className={stepClass} aria-label="Quitar una" disabled={quantities[i] === 0} onClick={() => change(i, -1)}>
                <Minus className="size-4" strokeWidth={1.6} aria-hidden />
              </button>
              <span className="w-9 text-center text-[15px] font-medium tabular-nums" aria-live="polite">
                {quantities[i]}
              </span>
              <button type="button" className={stepClass} aria-label="Agregar una" onClick={() => change(i, 1)}>
                <Plus className="size-4" strokeWidth={1.6} aria-hidden />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col border-t p-4 sm:p-5 lg:border-t-0 lg:border-l">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[15px] font-medium">Dr. Andrés Villaseñor</p>
          <Estado tone={sent ? "estado-curso" : "estado-inicial"}>{sent ? "Enviada" : "Borrador"}</Estado>
        </div>
        <p className="text-sm text-muted-foreground">
          {pieces} {pieces === 1 ? "pieza" : "piezas"}
        </p>
        <dl className="mt-4 space-y-1 text-sm lg:mt-auto lg:pt-6">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd><Monto value={subtotal} /></dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">IVA 16 %</dt>
            <dd><Monto value={subtotal * 0.16} /></dd>
          </div>
        </dl>
        <p className="mt-2 border-t pt-2 text-right font-display text-[2.25rem] leading-tight font-light tracking-[-0.03em]">
          <Monto value={subtotal * 1.16} />
        </p>
        <Boton
          solid
          className="mt-4 w-full"
          disabled={pieces === 0 || sent}
          onClick={() => {
            go(step);
            setOwn(quantities);
            setSent(true);
          }}
        >
          {sent ? "Enviada en PDF" : <><Send aria-hidden /> Enviar en PDF</>}
        </Boton>
      </div>
    </Hoja>
  );
}
