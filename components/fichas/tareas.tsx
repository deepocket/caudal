"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Hoja } from "@/components/fichas/piezas";
import { useScript } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

const tasks = [
  { what: "Confirmar la guía de la C-0771", who: "Ana", when: "hoy" },
  { what: "Mandar estados de cuenta", who: "Jorge", when: "hoy" },
  { what: "Llamar a Clínica del Parque", who: "Ana", when: "mañana" },
  { what: "Contar anclas de sutura", who: "Luis", when: "viernes" },
];

export function Tareas() {
  const { ref, step, go } = useScript(1, 1100);
  const [own, setOwn] = useState<boolean[] | null>(null);
  const done = own ?? tasks.map((_, i) => i < step);
  const left = done.filter((value) => !value).length;

  return (
    <Hoja ref={ref} className="p-4 sm:p-5">
      <p aria-live="polite" className="text-[15px] font-medium">
        {left === 0 ? "Todo listo" : `${left} ${left === 1 ? "pendiente" : "pendientes"}`}
      </p>
      <ul className="mt-2 divide-y border-t">
        {tasks.map((task, i) => (
          <li key={task.what}>
            <button
              type="button"
              aria-pressed={done[i]}
              onClick={() => {
                go(step);
                setOwn(done.map((value, n) => (n === i ? !value : value)));
              }}
              className="flex w-full items-start gap-3 py-3 text-left outline-none focus-visible:bg-muted"
            >
              <span
                aria-hidden
                className={cn(
                  "mt-px grid size-[22px] shrink-0 place-items-center rounded-full border transition-colors duration-300",
                  done[i] ? "border-foreground bg-foreground text-background" : "border-input",
                )}
              >
                {done[i] ? <Check className="size-3.5 animate-in duration-300 zoom-in-50" strokeWidth={2} /> : null}
              </span>
              <span className="min-w-0">
                <span className={cn("block text-[15px] leading-snug transition-colors duration-300", done[i] && "text-muted-foreground line-through")}>
                  {task.what}
                </span>
                <span className="text-sm text-muted-foreground">
                  {task.who}, {task.when}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Hoja>
  );
}
