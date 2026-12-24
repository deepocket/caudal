"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { monthlyTotals, type SeriesKey } from "@/components/crm-demo/dashboard-screen";
import { Boton, Hoja, Monto } from "@/components/fichas/piezas";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

// Los mismos totales que la gráfica del Dashboard en el demo.
const data = monthlyTotals();
const names: Record<SeriesKey, string> = { ventas: "Ventas", ingresos: "Ingresos", compras: "Compras" };
const keys = Object.keys(names) as SeriesKey[];
const TOP = 140000;
const whole = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });

/** El negocio por mes: se cambia la serie, se toca un mes y se esconden los montos. */
export function Tablero() {
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const [seen, setSeen] = useState(false);
  const [series, setSeries] = useState<SeriesKey>("ventas");
  const [month, setMonth] = useState(4);
  const [silent, setSilent] = useState(false);
  if (inView && !seen) setSeen(true);

  const selected = data[month];
  return (
    <Hoja ref={ref} className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {names[series]} de {selected.name}
            {selected.partial ? ", al día 15" : ""}
          </p>
          <p className="font-display text-[clamp(2.25rem,1.9rem+1.6vw,3rem)] leading-tight font-light tracking-[-0.03em]">
            {silent ? "$•••,•••" : <Monto value={selected[series]} format={(n) => `$${whole.format(n)}`} />}
          </p>
        </div>
        <Boton aria-pressed={silent} aria-label="Ocultar los montos" onClick={() => setSilent(!silent)} className="px-3">
          {silent ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </Boton>
      </div>

      <div role="group" aria-label="Qué ver" className="mt-2 flex gap-5 border-b">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={series === key}
            onClick={() => setSeries(key)}
            className={cn(
              "-mb-px h-11 border-b-2 text-[15px] transition-colors outline-none focus-visible:bg-muted",
              series === key ? "border-foreground font-medium" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {names[key]}
          </button>
        ))}
      </div>

      <div className="mt-5 grid h-[212px] grid-cols-6 gap-2 sm:gap-4">
        {data.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={month === i}
            aria-label={`${names[series]} de ${item.name}${silent ? "" : `: $${whole.format(item[series])}`}`}
            onClick={() => setMonth(i)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setMonth(i);
            }}
            className="group flex min-w-0 flex-col rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <span className="relative block w-full flex-1 overflow-hidden border-b border-foreground/40">
              <span
                className={cn(
                  "absolute inset-0 origin-bottom rounded-t-[4px] transition-[transform,background-color] duration-700 ease-salida",
                  month === i ? "bg-foreground" : "bg-menta group-hover:bg-[#b3d09f]",
                )}
                style={{
                  transform: `translateY(${seen ? 100 - (item[series] / TOP) * 100 : 100}%)`,
                  transitionDelay: seen ? `${i * 45}ms` : undefined,
                }}
              />
            </span>
            <span className={cn("mt-1.5 text-sm", month === i ? "font-medium" : "text-muted-foreground")}>
              {item.name.slice(0, 3)}
            </span>
          </button>
        ))}
      </div>
    </Hoja>
  );
}
