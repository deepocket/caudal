// Monthly plans in Mexican pesos plus IVA, and an enterprise quote. Shared by
// the page, the FAQ, the structured data and the Markdown agents read.
//
// The limits are the ones in caudal-app's `planes` table. No feature is locked
// by plan there: what changes is users, invoices per month and the own email
// domain. Keep both in step, and list here only what the app does today.

export const pricing = {
  currency: "MXN",
  plans: [
    {
      key: "basico",
      name: "Básico",
      fit: "Para dejar las hojas de cálculo.",
      monthly: 999,
      yearly: 9990,
      limits: ["Hasta 3 usuarios", "100 facturas al mes, con timbres"],
    },
    {
      key: "pro",
      name: "Pro",
      fit: "Para un equipo con ventas, almacén y administración.",
      monthly: 1999,
      yearly: 19990,
      limits: ["Hasta 10 usuarios", "1,000 facturas al mes, con timbres", "Correos desde su propio dominio"],
    },
  ],
  enterprise: {
    name: "A la medida",
    fit: "Para operaciones más grandes.",
    limits: ["Más de 10 usuarios", "Más de 1,000 facturas al mes", "Correos desde su propio dominio"],
  },
} as const;

/** What every plan brings, whatever its size. */
export const included = [
  { term: "Cotizaciones", detail: "En PDF con su logo, plantillas y seguimiento de cada venta." },
  { term: "Inventario", detail: "Lote, caducidad y lectura de códigos con la cámara." },
  { term: "Control de almacén", detail: "Cuarentena de lo vencido y conteo físico, con acta firmada." },
  { term: "Compras", detail: "Lee el PDF de la factura de su proveedor, aunque esté en inglés." },
  { term: "Entregas", detail: "En partes, con el lote de cada pieza y su número de guía." },
  { term: "Facturación", detail: "CFDI 4.0, complementos de pago, notas de crédito y cancelaciones." },
  { term: "Cobranza", detail: "Abonos, saldos vencidos y estados de cuenta por correo." },
  { term: "Tableros y reportes", detail: "Ventas, ingresos, compras y margen." },
  { term: "Tareas y bitácora", detail: "Quién hace qué, para cuándo y quién cambió cada dato." },
] as const;

const pesos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: pricing.currency,
  maximumFractionDigits: 0,
});

/** "$999" — how a price reads on the page. */
export const price = (amount: number) => pesos.format(amount);

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** One line per plan, for llms.txt and index.md. */
export const planLines = [
  ...pricing.plans.map(
    (plan) =>
      `**${plan.name}:** ${price(plan.monthly)} al mes más IVA, o ${price(plan.yearly)} al año más IVA. ${plan.limits.join(". ")}.`,
  ),
  `**${pricing.enterprise.name}:** con cotización. ${pricing.enterprise.limits.join(". ")}.`,
];

/** The short answer for the FAQ and llms.txt. */
export const pricingSummary = `Hay dos planes al mes, en pesos mexicanos más IVA: ${pricing.plans
  .map((plan) => `${plan.name}, de ${price(plan.monthly)}, ${lower(plan.limits[0])} y ${plan.limits[1]}`)
  .join("; ")}. Si paga el año completo, paga 10 meses. Para operaciones más grandes se hace una cotización.`;

export const includedSummary =
  "Todos los planes traen todo Caudal: cotizaciones, inventario, compras, entregas, facturación, cobranza, tableros, tareas y bitácora. Cambian los usuarios y las facturas al mes, y desde el plan Pro sus correos pueden salir de su propio dominio. Los complementos de pago y las notas de crédito no cuentan como facturas.";
