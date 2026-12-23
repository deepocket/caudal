import { CallLink } from "@/components/landing/call-link";
import { LeadForm } from "@/components/landing/lead-form";
import { Section, twoColumns } from "@/components/landing/section";
import { site } from "@/lib/site";

/** The lead form every "Agendar demo" points to. */
export function Contact() {
  return (
    <Section id="contacto" phrase="Agende una demo. Le mostramos una venta como las suyas, de principio a fin.">
      <div className={twoColumns}>
        <div className="cuerpo mb-10 text-muted-foreground md:mb-0 md:pr-12">
          <p>
            También puede escribirnos a{" "}
            <a href={`mailto:${site.email}`} className="text-foreground underline underline-offset-4">
              {site.email}
            </a>
            .
          </p>
          <CallLink className="mt-2 inline-block text-foreground underline underline-offset-4" />
          <p className="mt-6 max-w-[24em] text-sm">
            Sus datos solo se usan para agendar la demo y darle seguimiento. No los compartimos con nadie.
          </p>
        </div>
        <LeadForm />
      </div>
    </Section>
  );
}
