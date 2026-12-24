"use client";

import { useRef, useState } from "react";
import { Cobro } from "@/components/fichas/cobrar";
import { Section } from "@/components/landing/section";
import { collections, type CollectionKey } from "@/lib/collections";
import { cn } from "@/lib/utils";

/** How Caudal collects: pick a way to get paid and see what the system does with it. */
export function Collections() {
  const [kind, setKind] = useState<CollectionKey>("vencido");
  const list = useRef<HTMLUListElement>(null);
  const current = collections.find((row) => row.key === kind) ?? collections[0];

  function pick(key: CollectionKey, button: HTMLElement) {
    setKind(key);
    // On phones the choices are a strip: bring the chosen one to the middle.
    const strip = list.current;
    if (strip && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2, behavior: "smooth" });
    }
  }

  return (
    <Section
      id="cobranza"
      phrase="Sepa quién le debe, cuánto y desde cuándo."
      intro={<p>Elija cómo le pagan y vea qué hace Caudal con cada cobro.</p>}
    >
      <div className="ficha overflow-hidden rounded-2xl bg-yodo lg:grid lg:grid-cols-[42fr_58fr]">
        <div className="lg:p-8 lg:pr-4">
          <ul
            ref={list}
            className="relative flex gap-2 overflow-x-auto px-5 pt-5 pb-1 [scrollbar-width:none] sm:px-7 sm:pt-7 lg:block lg:p-0"
          >
            {collections.map((row) => {
              const active = row.key === kind;
              return (
                <li key={row.key} className="shrink-0 lg:border-b lg:last:border-b-0">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={(event) => pick(row.key, event.currentTarget)}
                    className={cn(
                      "rounded-full border border-foreground/35 px-4 text-[15px] whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring max-lg:h-11",
                      "lg:w-full lg:rounded-sm lg:border-0 lg:px-0 lg:py-3.5 lg:text-left lg:font-display lg:text-[1.5rem] lg:leading-snug lg:font-light lg:tracking-[-0.02em] lg:whitespace-normal",
                      active
                        ? "max-lg:bg-foreground max-lg:text-background"
                        : "lg:text-muted-foreground lg:hover:text-foreground",
                    )}
                  >
                    <span className="lg:hidden">{row.short}</span>
                    <span className="max-lg:hidden">{row.term}</span>
                  </button>
                  <div
                    className={cn(
                      "hidden transition-[grid-template-rows,opacity] duration-400 ease-salida lg:grid",
                      active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <p className="overflow-hidden text-[1.0625rem] leading-[1.55]">
                      <span className="block max-w-[27em] pb-5">{row.detail}</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="p-5 pt-4 sm:p-7 sm:pt-5 lg:flex lg:min-h-[560px] lg:flex-col lg:justify-center lg:p-10">
          <p aria-live="polite" className="mb-4 min-h-[4.8em] text-[1.0625rem] leading-[1.55] text-pretty sm:min-h-0 lg:hidden">
            {current.detail}
          </p>
          <div className="max-lg:min-h-[430px]">
            <Cobro kind={kind} />
          </div>
        </div>
      </div>
    </Section>
  );
}
