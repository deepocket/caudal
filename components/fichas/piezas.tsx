"use client";

import { useId, useRef } from "react";
import { Check, Plus, X } from "lucide-react";
import { useRollingNumber } from "@/hooks/use-in-view";
import type { ProductModule } from "@/lib/product-content";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

// Lo que comparten las fichas: el fondo de color, la ventana blanca y el
// detalle que se abre con el botón de la esquina.

export type Fondo = "salvia" | "menta" | "campo" | "yodo";

const fondos: Record<Fondo, string> = {
  salvia: "bg-salvia",
  menta: "bg-menta",
  campo: "bg-campo",
  yodo: "bg-yodo",
};

const pesos = new Intl.NumberFormat("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (n: number) => `$${pesos.format(n)}`;

/** Un monto que rueda hasta su nuevo valor. El lector de pantalla solo oye el final. */
export function Monto({ value, format = money, className }: { value: number; format?: (n: number) => string; className?: string }) {
  const shown = useRollingNumber(value);
  return (
    <span className={cn("tabular-nums", className)}>
      <span aria-hidden>{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

export function Estado({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={cn("estado text-sm", tone)}>{children}</span>;
}

export function Boton({
  solid = false,
  className,
  ...props
}: React.ComponentProps<"button"> & { solid?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium whitespace-nowrap transition-[background-color,scale,opacity] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0",
        solid
          ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
          : "border-input bg-background hover:bg-muted",
        className,
      )}
      {...props}
    />
  );
}

/** La ventana blanca donde vive la prueba. Datos de ejemplo: fuera de los buscadores. */
export function Hoja({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-nosnippet
      className={cn("hoja rounded-xl shadow-[0_24px_48px_-32px_rgb(31_58_29/0.55)]", className)}
      {...props}
    />
  );
}

/** Una prueba con su nombre, lo que resuelve y el detalle de todo lo que incluye. */
export function Ficha({
  module,
  fondo,
  className,
  children,
}: {
  module: ProductModule;
  fondo: Fondo;
  className?: string;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => dialog.current?.close();

  return (
    <article
      id={`ficha-${module.key}`}
      className={cn("ficha entra flex min-w-0 flex-col overflow-hidden rounded-2xl p-5 sm:p-7", fondos[fondo], className)}
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-[15px] text-muted-foreground">{module.name}</p>
          <h3 className="titulo mt-1 max-w-[16em] text-balance">{module.claim}</h3>
        </div>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Qué incluye ${module.name}`}
          onClick={() => dialog.current?.showModal()}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-background transition-[rotate,scale] duration-300 ease-salida outline-none hover:rotate-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-95"
        >
          <Plus className="size-5" strokeWidth={1.5} aria-hidden />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-end">{children}</div>

      {/* <dialog> del navegador: el texto está siempre en la página para los buscadores. */}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="hoja m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-2xl p-0 duration-300 ease-salida open:animate-in open:slide-in-from-bottom-8 open:fade-in sm:m-auto sm:max-w-[40rem] sm:rounded-2xl"
      >
        <div className="p-6 pb-8 sm:p-10">
          <div className="flex items-start justify-between gap-6">
            <h4 id={titleId} className="titulo">
              {module.name}
            </h4>
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar"
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring",
                fondos[fondo],
              )}
            >
              <X className="size-5" strokeWidth={1.5} aria-hidden />
            </button>
          </div>
          <p className="cuerpo mt-3 text-muted-foreground">{module.description}</p>
          <ul className="cuerpo mt-7 divide-y border-y">
            {module.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-3 py-3">
                <Check className="mt-1 size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                {bullet}
              </li>
            ))}
          </ul>
          <a
            href={site.demoHref}
            onClick={close}
            data-cta="agendar-demo"
            className="mt-8 inline-flex h-12 items-center rounded-md bg-primary px-6 text-base font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Agendar demo
          </a>
        </div>
      </dialog>
    </article>
  );
}
