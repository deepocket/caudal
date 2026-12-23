import { Section } from "@/components/landing/section";
import { price, pricing } from "@/lib/pricing";

export function Pricing() {
  const figures = [
    ...pricing.plans.map((amount) => ({ figure: price(amount), note: "al mes" })),
    { figure: "A la medida", note: "cotización para operaciones más grandes" },
  ];
  return (
    <Section
      id="precios"
      phrase="Se paga por mes, según su operación."
      intro={<p>Precios en pesos mexicanos. En la demo vemos cuál le conviene.</p>}
    >
      <ul className="grid border-b md:grid-cols-3 md:gap-x-10">
        {figures.map((item) => (
          <li key={item.figure} className="border-t pt-5 pb-8">
            <p className="font-display text-[clamp(2.75rem,2rem+2.4vw,4rem)] leading-tight font-light tracking-[-0.035em] tabular-nums">
              {item.figure}
            </p>
            <p className="cuerpo text-muted-foreground">{item.note}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
