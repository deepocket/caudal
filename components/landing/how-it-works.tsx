"use client";

import { Section } from "@/components/landing/section";
import { useScript } from "@/hooks/use-in-view";
import { flowStages } from "@/lib/flow-stages";
import { cn } from "@/lib/utils";

// Each step leaves a sheet in the sale's folder, with the same example sale as
// the demo (C-0771). Example data: keep it out of search snippets.
const sheets: readonly {
  tab: string;
  rows: readonly (readonly [string, string])[];
  status: string;
  tone: string;
}[] = [
  {
    tab: "C-0771",
    rows: [
      ["2 puntas de radiofrecuencia", "$6,200.00"],
      ["2 cuchillas de shaver", "$2,900.00"],
      ["1 ancla de sutura", "$2,900.00"],
      ["Total con IVA", "$13,920.00"],
    ],
    status: "Enviada",
    tone: "estado-curso",
  },
  {
    tab: "5 piezas",
    rows: [
      ["L24A117, caduca 31/01/2027", "4 → 2 pz"],
      ["L25C042, caduca 31/03/2027", "9 → 7 pz"],
      ["L25B310, caduca 29/02/2028", "14 → 13 pz"],
    ],
    status: "Aceptada",
    tone: "estado-firme",
  },
  {
    tab: "Guía 7749 3310 2284",
    rows: [
      ["Lote L24A117", "2 pz"],
      ["Lote L25C042", "2 pz"],
      ["Lote L25B310", "1 pz"],
      ["Recibió", "Almacén"],
    ],
    status: "Entregada",
    tone: "estado-firme",
  },
  {
    tab: "A-1044",
    rows: [
      ["Uso de CFDI", "G01"],
      ["Método de pago", "PPD, en parcialidades"],
      ["Total", "$13,920.00"],
    ],
    status: "Facturada",
    tone: "estado-firme",
  },
  {
    tab: "$13,920.00",
    rows: [
      ["15/12/2026, transferencia", "$6,960.00"],
      ["14/01/2027, transferencia", "$6,960.00"],
      ["Saldo", "$0.00"],
    ],
    status: "Completada",
    tone: "estado-completo",
  },
];

const colors = ["bg-salvia", "bg-campo", "bg-menta", "bg-yodo", "bg-menta"];
const LAST = flowStages.length - 1;
const TAB = 46;
const SECONDS = 3.4;

/**
 * A sale as a folder that fills up by itself, one sheet per step. What already
 * happened stays as tabs on top, what is missing waits at the bottom, and any
 * step can be opened.
 */
export function HowItWorks() {
  const { ref, step, go, playing } = useScript(LAST, SECONDS * 1000, 0.3);

  return (
    <Section id="como-funciona" phrase="Una venta va de la cotización al cobro en cinco pasos.">
      <div ref={ref} className="grid gap-x-12 gap-y-6 lg:grid-cols-[42fr_58fr]">
        <div>
          <ol className="grid grid-cols-5 gap-2 lg:block">
            {flowStages.map((stage, index) => {
              const active = index === step;
              return (
                <li key={stage.name} className="lg:border-b">
                  <button
                    type="button"
                    aria-current={active ? "step" : undefined}
                    onClick={() => go(index)}
                    className="group block w-full rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 lg:flex lg:items-baseline lg:gap-5 lg:py-4"
                  >
                    {/* On phones the row of bars is the timeline; it fills while the step is on. */}
                    <span aria-hidden className="block h-1 overflow-hidden rounded-full bg-secondary lg:hidden">
                      <span
                        key={`${active}`}
                        className={cn(
                          "block h-full origin-left bg-foreground",
                          index > step && "scale-x-0",
                          active && playing && "animate-[avance_linear_both]",
                        )}
                        style={active && playing ? { animationDuration: `${SECONDS}s` } : undefined}
                      />
                    </span>
                    <span aria-hidden className={cn("hidden w-10 text-[15px] tabular-nums lg:block", !active && "text-muted-foreground")}>
                      0{index + 1}
                    </span>
                    <span
                      className={cn(
                        "block pt-2 pb-3 text-[clamp(0.625rem,3.05vw,0.9375rem)] max-lg:tracking-tight transition-colors lg:p-0 lg:font-display lg:text-[1.75rem] lg:leading-tight lg:font-light lg:tracking-[-0.02em]",
                        active ? "text-foreground max-lg:font-medium" : "text-muted-foreground group-hover:text-foreground",
                      )}
                    >
                      {stage.name}
                    </span>
                  </button>
                  <div
                    className={cn(
                      "hidden transition-[grid-template-rows,opacity] duration-500 ease-salida lg:grid",
                      active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <p className="cuerpo overflow-hidden pl-15 text-muted-foreground">
                      <span className="block max-w-[26em] pb-5">{stage.detail}</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
          {/* All the details share one cell, so the page never jumps when the step changes. */}
          <div className="mt-3 grid lg:hidden">
            {flowStages.map((stage, index) => (
              <p
                key={stage.name}
                aria-hidden={index !== step}
                className={cn(
                  "cuerpo col-start-1 row-start-1 text-muted-foreground transition-[opacity,translate] duration-300",
                  index !== step && "invisible translate-y-1 opacity-0",
                )}
              >
                {stage.detail}
              </p>
            ))}
          </div>
        </div>

        <div
          data-nosnippet
          className={cn(
            "ficha relative h-[442px] overflow-hidden rounded-2xl transition-colors duration-700 sm:h-[474px]",
            colors[step],
          )}
        >
          {sheets.map((sheet, index) => {
            const waiting = index > step;
            return (
              // The list of steps is the way in for keyboards; here the tabs also answer to a tap.
              <div
                key={sheet.tab}
                aria-hidden={index !== step}
                onClick={index === step ? undefined : () => go(index)}
                className={cn(
                  "hoja absolute inset-x-4 h-full rounded-t-xl shadow-[0_-10px_30px_-18px_rgb(31_58_29/0.5)] transition-[top,scale,background-color] duration-700 ease-salida sm:inset-x-10",
                  waiting && "bg-white/60",
                  index !== step && "cursor-pointer",
                )}
                style={{
                  top: waiting ? `calc(100% - ${(sheets.length - index) * TAB}px)` : `${20 + index * TAB}px`,
                  scale: waiting ? undefined : `${1 - (step - index) * 0.015} 1`,
                }}
              >
                <div className="flex items-center justify-between gap-4 px-4 sm:px-6" style={{ height: TAB }}>
                  <p className={cn("text-[15px]", waiting ? "text-muted-foreground" : "font-medium")}>{flowStages[index].name}</p>
                  {waiting ? null : (
                    <p className="animate-in truncate text-sm text-muted-foreground duration-500 fade-in tabular-nums">{sheet.tab}</p>
                  )}
                </div>
                <div className={cn("px-4 transition-opacity duration-300 sm:px-6", index !== step && "opacity-0")}>
                  <dl className="divide-y border-y text-[15px]">
                    {sheet.rows.map(([label, value]) => (
                      <div key={label} className="flex items-baseline justify-between gap-4 py-2 sm:py-2.5">
                        <dt className="min-w-0 text-muted-foreground max-sm:text-sm">{label}</dt>
                        <dd className="shrink-0 tabular-nums max-sm:text-sm">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className={cn("estado mt-2.5 text-[15px]", sheet.tone)}>{sheet.status}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
