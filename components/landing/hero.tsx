import { CrmDemo } from "@/components/crm-demo/crm-demo";
import { DemoButton } from "@/components/demo-button";
import { container, twoColumns } from "@/components/landing/section";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** What it is, for whom, and the CRM itself ready to use: all on the first screen. */
export function Hero() {
  return (
    <section aria-labelledby="titulo-principal" className={cn(container, "pt-9 pb-16 md:pt-14 md:pb-24")}>
      <h1 id="titulo-principal" className="frase max-w-[17em]">
        {site.headline}
      </h1>
      <div className={cn(twoColumns, "cuerpo mt-6 mb-9 text-muted-foreground md:mb-10")}>
        <p className="mb-4 md:mb-0 md:pr-14">
          Hecho dentro de una distribuidora.{" "}
          <a
            href="#artroconfort"
            className="rounded-sm text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ArtroConfort lo usa todos los días
          </a>
          .
        </p>
        <p className="max-w-[36em]">
          Cotice, compre, entregue con lote, facture y cobre en un solo lugar. Aquí abajo está el CRM, con
          datos de ejemplo. Úselo: empiece por aceptar la venta C-0771.
        </p>
      </div>
      <h2 className="sr-only">Demo interactivo del CRM</h2>
      <div id="demo" className="max-sm:-mx-2">
        <CrmDemo />
      </div>
      <div className={cn(twoColumns, "mt-4")}>
        <p className="max-w-[44em] text-sm text-muted-foreground md:col-start-2">
          Versión simplificada. El CRM completo también tiene Proveedores, Reportes, Tableros, Tareas,
          Notas y Bitácora, y timbra ante el SAT.
        </p>
      </div>
      <DemoButton size="hero" className="mt-8 w-full md:hidden" />
    </section>
  );
}
