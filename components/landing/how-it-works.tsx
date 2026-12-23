import { Section, twoColumns } from "@/components/landing/section";
import { flowStages } from "@/lib/flow-stages";
import { cn } from "@/lib/utils";

// Each step shows the piece of paper it leaves behind, with the same example
// sale as the demo (C-0771). Example data: keep it out of search snippets.
const samples: readonly { rows: readonly (readonly [string, string])[]; status: string; tone: string }[] = [
  {
    rows: [
      ["2 puntas de radiofrecuencia", "$6,200.00"],
      ["2 cuchillas de shaver", "$2,900.00"],
      ["1 ancla de sutura", "$2,900.00"],
      ["Total con IVA", "$13,920.00"],
    ],
    status: "Enviada",
    tone: "estado-curso",
  },
  {
    rows: [
      ["L24A117, caduca 31/01/2027", "4 → 2 pz"],
      ["L25C042, caduca 31/03/2027", "9 → 7 pz"],
      ["L25B310, caduca 29/02/2028", "14 → 13 pz"],
    ],
    status: "Aceptada",
    tone: "estado-firme",
  },
  {
    rows: [
      ["Lote L24A117", "2 pz"],
      ["Guía", "7749 3310 2284"],
      ["Recibió", "Almacén"],
    ],
    status: "Entregada",
    tone: "estado-firme",
  },
  {
    rows: [
      ["Factura", "A-1044"],
      ["Método de pago", "PPD, en parcialidades"],
      ["Total", "$13,920.00"],
    ],
    status: "Facturada",
    tone: "estado-firme",
  },
  {
    rows: [
      ["15/12/2026, transferencia", "$6,960.00"],
      ["14/01/2027, transferencia", "$6,960.00"],
      ["Saldo", "$0.00"],
    ],
    status: "Completada",
    tone: "estado-completo",
  },
];

export function HowItWorks() {
  return (
    <Section
      id="como-funciona"
      phrase="Una venta va de la cotización al cobro en cinco pasos."
      intro={
        <p>
          Cada paso usa los datos del anterior. Nadie vuelve a capturar al cliente, los productos ni los
          precios.
        </p>
      }
    >
      <ol>
        {flowStages.map((stage, index) => {
          const sample = samples[index];
          return (
            <li key={stage.name} className={cn(twoColumns, "border-t py-8 last:border-b md:py-10")}>
              <p aria-hidden className="numero">
                0{index + 1}
              </p>
              <div className="mt-4 grid gap-x-12 gap-y-6 md:mt-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
                <div>
                  <h3 className="titulo">{stage.name}</h3>
                  <p className="cuerpo mt-2 max-w-[30em] text-muted-foreground">{stage.detail}</p>
                </div>
                <div data-nosnippet className="self-start text-sm">
                  <dl className="divide-y border-y">
                    {sample.rows.map(([label, value]) => (
                      <div key={label} className="flex items-baseline justify-between gap-6 py-2">
                        <dt className="min-w-0 text-muted-foreground">{label}</dt>
                        <dd className="shrink-0 tabular-nums">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className={cn("estado mt-2.5", sample.tone)}>{sample.status}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
