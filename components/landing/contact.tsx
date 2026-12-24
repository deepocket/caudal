import { CallLink } from "@/components/landing/call-link";
import { LeadForm } from "@/components/landing/lead-form";
import { container } from "@/components/landing/section";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The lead form every "Agendar demo" points to. */
export function Contact() {
  return (
    <section id="contacto" aria-labelledby="contacto-titulo">
      <div className={cn(container, "pt-6 pb-14 max-sm:px-3 md:pt-10 md:pb-20")}>
        <div className="ficha grid gap-8 rounded-2xl bg-menta p-5 pt-8 sm:p-10 lg:grid-cols-[42fr_58fr] lg:p-12">
          <div className="flex flex-col justify-between gap-6 max-sm:px-1 lg:pr-6">
            <h2 id="contacto-titulo" className="frase-seccion">
              Agende una demo. Le mostramos una venta como las suyas, de principio a fin.
            </h2>
            <div className="cuerpo text-muted-foreground">
              <p>
                También puede escribirnos a{" "}
                <a href={`mailto:${site.email}`} className="text-foreground underline underline-offset-4">
                  {site.email}
                </a>
                .
              </p>
              <CallLink className="mt-2 inline-block text-foreground underline underline-offset-4" />
              <p className="mt-3 max-w-[26em] text-sm">
                Sus datos solo se usan para agendar la demo y darle seguimiento. No los compartimos con nadie.
              </p>
            </div>
          </div>
          <div className="hoja rounded-xl p-5 sm:p-8">
            <LeadForm />
          </div>
        </div>
      </div>
    </section>
  );
}
