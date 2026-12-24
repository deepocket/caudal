import { Section } from "@/components/landing/section";
import { price, pricing } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const colors = ["bg-salvia", "bg-menta", "bg-campo"];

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
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {figures.map((item, i) => (
          <li
            key={item.figure}
            className={cn(
              "ficha entra flex min-h-40 flex-col justify-end rounded-2xl p-5 last:col-span-2 sm:p-7 md:min-h-64 md:last:col-span-1",
              colors[i],
            )}
          >
            <p className="font-display text-[clamp(2.5rem,1.8rem+2.4vw,4rem)] leading-tight font-light tracking-[-0.035em] tabular-nums">
              {item.figure}
            </p>
            <p className="cuerpo text-muted-foreground">{item.note}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
