import { CrmDemo } from "@/components/crm-demo/crm-demo";
import { container, twoColumns } from "@/components/landing/section";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** What it is and for whom on the white sheet; right below, on ink, the CRM ready to use. */
export function Hero() {
  return (
    <section aria-labelledby="titulo-principal">
      <div className={cn(container, "pt-9 pb-10 md:pt-14 md:pb-12")}>
        <h1 id="titulo-principal" className="frase max-w-[17em]">
          {site.headline}
        </h1>
        <div className={cn(twoColumns, "cuerpo mt-6 text-muted-foreground")}>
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
            Cotice, compre, entregue con lote, facture y cobre en un solo lugar. Aquí abajo está el CRM: úselo.
          </p>
        </div>
      </div>
      <div id="demo" className="tinta -scroll-mt-6 md:-scroll-mt-4">
        <div className={cn(container, "pt-7 pb-10 max-sm:px-3 md:pt-9 md:pb-14")}>
          <h2 className="sr-only">Demo interactivo del CRM</h2>
          <CrmDemo />
          <p className="mt-5 max-w-[44em] max-sm:px-2 text-sm text-pretty text-muted-foreground">
            Versión simplificada. El CRM completo también tiene Proveedores, Reportes, Tableros, Tareas, Notas y
            Bitácora, y timbra ante el SAT.
          </p>
        </div>
      </div>
    </section>
  );
}
