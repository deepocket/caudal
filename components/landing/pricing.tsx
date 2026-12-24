import { Section } from "@/components/landing/section";
import { included, price, pricing } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const colors = ["bg-salvia", "bg-menta", "bg-campo"];

/** Three plans that only differ in size, and the one list they all share. */
export function Pricing() {
  const cards = [
    ...pricing.plans.map((plan) => ({
      ...plan,
      figure: price(plan.monthly),
      note: "al mes, más IVA",
      yearly: `o ${price(plan.yearly)} al año: paga 10 meses`,
    })),
    { ...pricing.enterprise, key: "medida", figure: "Cotización", note: "según su operación", yearly: null },
  ];
  return (
    <Section
      id="precios"
      phrase="Todos los planes traen todo. Cambia el tamaño de su equipo."
      intro={<p>Precios en pesos mexicanos. En la demo vemos cuál le conviene.</p>}
    >
      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {cards.map((card, i) => (
          <li key={card.key} className={cn("ficha entra flex flex-col rounded-2xl p-5 sm:p-7 sm:max-lg:last:col-span-2", colors[i])}>
            <h3 className="font-display text-[1.5rem] leading-[1.2] font-light tracking-[-0.02em]">{card.name}</h3>
            <p className="cuerpo mt-1 text-muted-foreground lg:min-h-[3.2em]">{card.fit}</p>
            <p className="mt-6 font-display text-[clamp(2.75rem,2.2rem+2vw,3.75rem)] leading-none font-light tracking-[-0.035em] tabular-nums lg:mt-10">
              {card.figure}
            </p>
            <p className="cuerpo mt-2">{card.note}</p>
            <p className="text-[15px] leading-[1.6] text-muted-foreground lg:min-h-[1.6em]">{card.yearly}</p>
            <ul className="mt-6">
              {card.limits.map((limit) => (
                <li key={limit} className="border-t py-3 text-[15px] leading-[1.5]">
                  {limit}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <div className="ficha entra mt-3 rounded-2xl bg-yodo p-5 sm:mt-4 sm:p-7">
        <h3 className="titulo">En todos los planes</h3>
        <dl className="mt-5 grid sm:grid-cols-2 sm:gap-x-8 lg:mt-8 lg:grid-cols-3 lg:gap-x-[4.5rem]">
          {included.map((item) => (
            <div key={item.term} className="border-t py-3 lg:py-4">
              <dt className="font-medium">{item.term}</dt>
              <dd className="text-pretty text-muted-foreground">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
