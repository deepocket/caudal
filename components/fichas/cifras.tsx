"use client";

import { useState } from "react";
import { useInView } from "@/hooks/use-in-view";
import { caseStudy } from "@/lib/case-study";
import { cn } from "@/lib/utils";

/** Se prende una sola vez, cuando la ficha entra en pantalla. */
function useSeen() {
  const [ref, inView] = useInView<HTMLElement>(0.4);
  const [seen, setSeen] = useState(false);
  if (inView && !seen) setSeen(true);
  return [ref, seen] as const;
}

const tile = "ficha entra flex min-w-0 flex-col justify-between gap-8 rounded-2xl p-5 sm:p-7";
const figureClass = "font-display text-[clamp(2.75rem,2rem+2.7vw,4.25rem)] leading-[0.9] font-light tracking-[-0.045em] tabular-nums";

/** Cien puntos: los llenos son las partidas que encontraron solas su producto. */
export function CifraCatalogo({ className }: { className?: string }) {
  const [ref, seen] = useSeen();
  const share = Number.parseInt(caseStudy.figure.value, 10);
  return (
    <article ref={ref} className={cn(tile, "bg-menta", className)}>
      <div aria-hidden className="grid w-full max-w-[17rem] grid-cols-10 gap-[clamp(3px,0.5vw,8px)]">
        {Array.from({ length: 100 }, (_, i) => (
          <span
            key={i}
            className={cn(
              "aspect-square rounded-full border border-foreground transition-colors duration-300",
              seen && i < share && "bg-foreground",
            )}
            style={{ transitionDelay: `${i * 9}ms` }}
          />
        ))}
      </div>
      <div>
        <p className={figureClass}>{caseStudy.figure.value}</p>
        <p className="mt-3 text-[15px] leading-snug text-pretty sm:text-[1.0625rem]">{caseStudy.figure.label}</p>
      </div>
    </article>
  );
}

const months = ["feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** Los meses que ArtroConfort lleva operando con Caudal. */
export function CifraMeses({ className }: { className?: string }) {
  const [ref, seen] = useSeen();
  return (
    <article ref={ref} className={cn(tile, "bg-campo", className)}>
      <div aria-hidden className="grid w-full max-w-[17rem] grid-cols-3 gap-[clamp(4px,0.5vw,8px)] sm:grid-cols-4">
        {months.map((month, i) => (
          <span
            key={month}
            className={cn(
              "grid aspect-[4/3] place-items-center rounded-md border border-foreground text-[clamp(0.75rem,0.9vw,0.9375rem)] transition-colors duration-500",
              seen && "bg-foreground text-background",
            )}
            style={{ transitionDelay: `${i * 80}ms` }}
          >
            {month}
          </span>
        ))}
      </div>
      <div>
        <p className={figureClass}>{caseStudy.since.value}</p>
        <p className="mt-3 text-[15px] leading-snug text-pretty sm:text-[1.0625rem]">{caseStudy.since.label}</p>
      </div>
    </article>
  );
}
