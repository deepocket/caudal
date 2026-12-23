import { balance, clientOf, initialState, isPending } from "@/components/crm-demo/model";
import { Section } from "@/components/landing/section";
import { collections } from "@/lib/collections";
import { cn } from "@/lib/utils";

const pesos = new Intl.NumberFormat("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** What the demo company is owed, so the page and the demo never disagree. */
function receivables() {
  const state = initialState();
  return state.quotes
    .filter((quote) => isPending(state, quote, "cobrar"))
    .map((quote) => ({
      client: clientOf(quote).name,
      age: quote.invoice?.age ?? null,
      due: balance(state, quote),
    }))
    .sort((a, b) => (b.age ?? -1) - (a.age ?? -1));
}

/** How Caudal collects: who owes, on the left; every way to get paid, on the right. */
export function Collections() {
  const rows = receivables();
  return (
    <Section id="cobranza" phrase="Sepa quién le debe, cuánto y desde cuándo.">
      <div className="gap-x-14 lg:grid lg:grid-cols-[42fr_58fr] lg:gap-x-0">
        {/* Example data: keep it out of search snippets. */}
        <div data-nosnippet className="mb-14 lg:mb-0 lg:pr-14">
          <div className="lg:sticky lg:top-28">
            <p className="text-sm text-muted-foreground">Por cobrar, con datos de ejemplo</p>
            <p className="mt-1 font-display text-[clamp(2.75rem,2rem+2.4vw,4rem)] leading-tight font-light tracking-[-0.035em] tabular-nums">
              ${pesos.format(rows.reduce((sum, row) => sum + row.due, 0))}
            </p>
            <table className="mt-5 w-full border-y text-[15px]">
              <thead>
                <tr className="border-b text-left text-sm text-muted-foreground [&>th]:py-2 [&>th]:font-normal">
                  <th>Cliente</th>
                  <th>Hace</th>
                  <th className="text-right">Saldo</th>
                </tr>
              </thead>
              <tbody className="divide-y tabular-nums [&_td]:py-3 [&_td]:align-top">
                {rows.map((row) => (
                  <tr key={row.client}>
                    <td className="pr-3">{row.client}</td>
                    <td className={cn("pr-3 whitespace-nowrap", (row.age ?? 0) > 30 && "font-medium")}>
                      {row.age === null ? "Sin factura" : `${row.age} días`}
                    </td>
                    <td className="text-right whitespace-nowrap">${pesos.format(row.due)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <dl className="border-b">
          {collections.map((row) => (
            <div key={row.term} className="border-t py-5 md:py-6">
              <dt className="font-display text-[1.625rem] leading-snug font-light tracking-[-0.02em]">{row.term}</dt>
              <dd className="cuerpo mt-1 max-w-[36em] text-muted-foreground">{row.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
