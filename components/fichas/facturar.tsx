"use client";

import { Check, TriangleAlert } from "lucide-react";
import { Boton, Hoja } from "@/components/fichas/piezas";
import { useScript } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

const checks = [
  { label: "RFC", value: "OVI190214KP3" },
  { label: "Régimen fiscal", value: "601" },
  { label: "Uso de CFDI", value: "G01" },
  { label: "Código postal", value: "76000" },
] as const;
const WRONG = "76O00";

/** La revisión antes de timbrar: un dato está mal y no deja pasar la factura. */
export function Facturar() {
  // 0 a 3 revisa cada dato, 4 encontró el error, 5 corregido, 6 timbrada
  const { ref, step, go, replay } = useScript(4, 520);
  const fixed = step >= 5;

  return (
    <Hoja ref={ref} className="relative p-4 sm:p-5">
      <p className="text-[15px] font-medium">Factura de la C-0771</p>
      <dl className="mt-3 divide-y border-y text-sm">
        {checks.map((check, i) => {
          const seen = step > i;
          const wrong = i === 3 && !fixed;
          return (
            <div key={check.label} className="flex h-11 items-center justify-between gap-3">
              <dt className="text-muted-foreground">{check.label}</dt>
              <dd className={cn("flex items-center gap-2 font-medium tabular-nums", seen && wrong && "text-warning")}>
                {wrong ? WRONG : check.value}
                <span className="grid size-5 place-items-center">
                  {seen ? (
                    <span key={String(wrong)} className="animate-in duration-300 ease-salida zoom-in-50">
                      {wrong ? (
                        <TriangleAlert className="size-4" strokeWidth={1.75} aria-label="No coincide" />
                      ) : (
                        <Check className="size-4" strokeWidth={1.75} aria-label="Correcto" />
                      )}
                    </span>
                  ) : (
                    <span aria-hidden className="size-1.5 rounded-full bg-muted-foreground/40" />
                  )}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      <p aria-live="polite" className="mt-3 min-h-10 text-sm text-pretty text-muted-foreground">
        {step < 4
          ? "Revisando los datos del cliente."
          : step === 4
            ? "El código postal lleva una letra O. El SAT la rechazaría."
            : step === 5
              ? "Todo coincide. Ya se puede timbrar."
              : "Lista para enviarse al cliente en PDF y XML."}
      </p>
      <div className="mt-3 grid">
        {step === 6 ? (
          <Boton onClick={replay}>Ver otra vez</Boton>
        ) : (
          <Boton solid disabled={step < 4} onClick={() => go(step + 1)}>
            {fixed ? "Timbrar factura" : "Corregir el código postal"}
          </Boton>
        )}
      </div>
      {step === 6 ? (
        <p className="absolute top-3 right-3 -rotate-6 animate-in rounded-md border-2 border-foreground bg-background px-3 py-1 font-display text-xl font-light duration-300 ease-salida zoom-in-150 fade-in">
          A-1044 timbrada
        </p>
      ) : null}
    </Hoja>
  );
}
