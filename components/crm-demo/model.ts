// Datos y reglas del demo interactivo. Siguen a la app real (caudal-app): una
// cotización aceptada ya es la venta; cobro, factura y entrega se registran por
// separado y en cualquier orden. Al aceptar se descuenta el inventario, primero
// el lote que caduca antes. Todos los registros son inventados: aquí nunca van
// clientes, médicos ni proveedores reales.

export type QuoteStatus = "borrador" | "enviada" | "aceptada" | "entregada" | "facturada" | "cobrada";
export type PaymentMethod = "PUE" | "PPD";
export const formasDePago = ["Transferencia", "Efectivo", "Cheque", "Tarjeta", "Otro"] as const;
export type FormaDePago = (typeof formasDePago)[number];

export type Lot = { id: string; expiry: string; stock: number };
export type Product = {
  ref: string;
  name: string;
  price: number;
  condition: "Nuevo" | "Reacondicionado";
  /** Piezas vendidas y promedio por mes: de ahí sale la cobertura en días. */
  sold: number;
  perMonth: number;
  /** En orden de caducidad: el primero es el que sale primero. */
  lots: Lot[];
};
export type Client = { id: string; name: string; company: string; rfc: string; city: string };
export type Line = { ref: string; qty: number; delivered: number; lots: { id: string; qty: number }[] };
export type Payment = {
  amount: number;
  date: string;
  form: FormaDePago;
  reference: string;
  /** Con factura PPD, cada pago lleva su complemento. */
  complement: boolean;
};
export type Invoice = { serie: string; date: string; age: number; method: PaymentMethod; usage: string };
export type Shipment = { carrier: string; tracking: string; receivedBy: string; date: string };
export type Quote = {
  folio: string;
  client: string;
  date: string;
  status: QuoteStatus;
  lines: Line[];
  payments: Payment[];
  invoice: Invoice | null;
  shipment: Shipment | null;
};
export type IncomingOrder = {
  id: string;
  supplier: string;
  country: string;
  what: string;
  tracking: string;
  carrier: string;
  ordered: string;
  arrives: string;
  received: boolean;
};

export const TODAY = "15/12/2026";
/** La venta que el recorrido lleva de la mano. */
export const GUIDED = "C-0771";

export const clients: readonly Client[] = [
  { id: "villasenor", name: "Dr. Andrés Villaseñor", company: "Ortopedia Villaseñor", rfc: "OVI190214KP3", city: "Querétaro" },
  { id: "parque", name: "Clínica del Parque", company: "Servicios Médicos del Parque", rfc: "SMP150930TN8", city: "León" },
  { id: "trevino", name: "Dra. Mariana Treviño", company: "Artroscopía Treviño", rfc: "ATR200611QW5", city: "Monterrey" },
  { id: "san-rafael", name: "Hospital San Rafael", company: "Hospitalaria San Rafael", rfc: "HSR180523KJ4", city: "San Luis Potosí" },
  { id: "norte", name: "Centro Quirúrgico Norte", company: "CQN Salud", rfc: "CSA170422HJ1", city: "Chihuahua" },
  { id: "dmc", name: "Distribuidora Médica Central", company: "DMC Insumos", rfc: "DIN120318PL6", city: "Aguascalientes" },
];

export const clientOf = (q: Quote) => clients.find((c) => c.id === q.client) ?? clients[0];

const initialProducts = (): Product[] => [
  { ref: "AR-9401", name: "Punta de radiofrecuencia 90°", price: 3100, condition: "Nuevo", sold: 38, perMonth: 9, lots: [{ id: "L24A117", expiry: "31/01/2027", stock: 4 }, { id: "L25F208", expiry: "30/09/2027", stock: 12 }] },
  { ref: "SH-4020", name: "Cuchilla de shaver 4.0 mm", price: 1450, condition: "Nuevo", sold: 64, perMonth: 14, lots: [{ id: "L25C042", expiry: "31/03/2027", stock: 9 }, { id: "L26A015", expiry: "31/01/2028", stock: 20 }] },
  { ref: "AN-5501", name: "Ancla de sutura 5.5 mm", price: 2900, condition: "Nuevo", sold: 27, perMonth: 6, lots: [{ id: "L25B310", expiry: "29/02/2028", stock: 14 }] },
  { ref: "CN-0808", name: "Cánula de artroscopía 8 mm", price: 1605, condition: "Nuevo", sold: 41, perMonth: 11, lots: [{ id: "L24K905", expiry: "30/11/2027", stock: 3 }] },
  { ref: "SU-2002", name: "Sutura de alta resistencia No. 2", price: 1290, condition: "Nuevo", sold: 52, perMonth: 12, lots: [{ id: "L25D118", expiry: "30/04/2028", stock: 24 }] },
  { ref: "BT-7700", name: "Batería de sistema motorizado", price: 7850, condition: "Nuevo", sold: 5, perMonth: 1, lots: [{ id: "SN 7700-2291", expiry: "", stock: 2 }] },
  { ref: "LN-4030", name: "Lente para artroscopía 4 mm, 30°", price: 38500, condition: "Reacondicionado", sold: 3, perMonth: 1, lots: [{ id: "SN 4030-118", expiry: "", stock: 1 }] },
];

const line = (ref: string, qty: number, lot: string, delivered = qty): Line => ({
  ref,
  qty,
  delivered,
  lots: lot ? [{ id: lot, qty }] : [],
});

const payment = (amount: number, date: string, form: FormaDePago, reference: string, complement = false): Payment => ({
  amount,
  date,
  form,
  reference,
  complement,
});

const initialQuotes = (): Quote[] => [
  {
    folio: "C-0772", client: "parque", date: "15/12/2026", status: "borrador",
    lines: [line("CN-0808", 2, "", 0), line("SH-4020", 1, "", 0)],
    payments: [], invoice: null, shipment: null,
  },
  {
    folio: GUIDED, client: "villasenor", date: "14/12/2026", status: "enviada",
    lines: [line("AR-9401", 2, "", 0), line("SH-4020", 2, "", 0), line("AN-5501", 1, "", 0)],
    payments: [], invoice: null, shipment: null,
  },
  {
    folio: "C-0769", client: "trevino", date: "11/12/2026", status: "cobrada",
    lines: [line("AN-5501", 4, "L25B310", 0)],
    payments: [payment(13456, "12/12/2026", "Transferencia", "SPEI 884120")],
    invoice: null, shipment: null,
  },
  {
    folio: "C-0768", client: "san-rafael", date: "02/12/2026", status: "facturada",
    lines: [line("AR-9401", 6, "L25F208"), line("CN-0808", 4, "L24K905")],
    payments: [payment(10000, "10/12/2026", "Transferencia", "SPEI 871554", true)],
    invoice: { serie: "A-1043", date: "03/12/2026", age: 12, method: "PPD", usage: "G01" },
    shipment: { carrier: "FedEx", tracking: "7749 2210 5531", receivedBy: "Almacén San Rafael", date: "05/12/2026" },
  },
  {
    folio: "C-0766", client: "norte", date: "06/11/2026", status: "entregada",
    lines: [line("BT-7700", 1, "SN 7700-2288")],
    payments: [],
    invoice: { serie: "A-1041", date: "09/11/2026", age: 36, method: "PUE", usage: "G03" },
    shipment: { carrier: "Entrega local", tracking: "", receivedBy: "Quirófano 2", date: "10/11/2026" },
  },
  {
    folio: "C-0760", client: "dmc", date: "01/12/2026", status: "aceptada",
    lines: [line("CN-0808", 5, "L24K905", 3)],
    payments: [payment(4654.5, "02/12/2026", "Cheque", "Cheque 0412")],
    invoice: null,
    shipment: { carrier: "Estafeta", tracking: "3015 8842 6610", receivedBy: "Recepción DMC", date: "04/12/2026" },
  },
  {
    folio: "C-0752", client: "parque", date: "05/10/2026", status: "entregada",
    lines: [line("SH-4020", 10, "L25C042")],
    payments: [payment(5000, "03/11/2026", "Transferencia", "SPEI 802213", true)],
    invoice: { serie: "A-1036", date: "06/10/2026", age: 70, method: "PPD", usage: "G01" },
    shipment: { carrier: "DHL", tracking: "4410 9083 27", receivedBy: "Farmacia", date: "08/10/2026" },
  },
  {
    folio: "C-0758", client: "san-rafael", date: "28/11/2026", status: "cobrada",
    lines: [line("AR-9401", 10, "L25F208"), line("SH-4020", 4, "L25C042")],
    payments: [payment(42688, "08/12/2026", "Transferencia", "SPEI 866019")],
    invoice: { serie: "A-1042", date: "30/11/2026", age: 15, method: "PUE", usage: "G01" },
    shipment: { carrier: "FedEx", tracking: "7749 1186 0042", receivedBy: "Almacén San Rafael", date: "02/12/2026" },
  },
];

const initialOrders = (): IncomingOrder[] => [
  { id: "p1", supplier: "Northbay Surgical", country: "Estados Unidos", what: "Cánulas de 8 mm, 40 piezas", tracking: "1Z 884 20W 03", carrier: "UPS", ordered: "04/12/2026", arrives: "18/12/2026", received: false },
  { id: "p2", supplier: "Instrumental del Bajío", country: "México", what: "Suturas No. 2, 3 cajas", tracking: "", carrier: "", ordered: "11/12/2026", arrives: "17/12/2026", received: false },
  { id: "p3", supplier: "Northbay Surgical", country: "Estados Unidos", what: "Puntas de radiofrecuencia, 12 piezas", tracking: "1Z 884 20W 91", carrier: "UPS", ordered: "10/11/2026", arrives: "24/11/2026", received: true },
];

/** Facturas de proveedor ya capturadas. Al recibir un pedido no se agregan solas. */
export const supplierInvoices = [
  { number: "F-7802", supplier: "Instrumental del Bajío", date: "09/12/2026", total: 21460, currency: "MXN", mxn: 21460 },
  { number: "INV-20418", supplier: "Northbay Surgical", date: "24/11/2026", total: 1980, currency: "USD", mxn: 36630 },
  { number: "F-7731", supplier: "Instrumental del Bajío", date: "12/11/2026", total: 18444, currency: "MXN", mxn: 18444 },
  { number: "INV-20377", supplier: "Northbay Surgical", date: "20/10/2026", total: 3240, currency: "USD", mxn: 59940 },
] as const;

// ——— Estado ———

export type State = { quotes: Quote[]; products: Product[]; orders: IncomingOrder[]; stamped: number; created: number };

export const initialState = (): State => ({
  quotes: initialQuotes(),
  products: initialProducts(),
  orders: initialOrders(),
  stamped: 0,
  created: 0,
});

const round = (n: number) => Math.round(n * 100) / 100;

export const productOf = (state: State, ref: string) =>
  state.products.find((p) => p.ref === ref) ?? state.products[0];

export const stockOf = (p: Product) => p.lots.reduce((sum, lot) => sum + lot.stock, 0);
/** El inventario se valúa a su costo; en el demo, un 58 % del precio de venta. */
export const costOf = (p: Product) => round(p.price * 0.58);
/** Los equipos llevan número de serie; lo demás, lote. */
export const lotLabel = (id: string) => (id.startsWith("SN") ? id : `Lote ${id}`);
type HasLines = Pick<Quote, "lines">;
export const subtotal = (state: State, q: HasLines) =>
  q.lines.reduce((sum, l) => sum + l.qty * productOf(state, l.ref).price, 0);
export const iva = (state: State, q: HasLines) => round(subtotal(state, q) * 0.16);
export const total = (state: State, q: HasLines) => round(subtotal(state, q) + iva(state, q));
export const paid = (q: Quote) => round(q.payments.reduce((sum, p) => sum + p.amount, 0));
export const balance = (state: State, q: Quote) => Math.max(0, round(total(state, q) - paid(q)));

export const isSale = (q: Quote) => q.status !== "borrador" && q.status !== "enviada";
export const isPaid = (state: State, q: Quote) => isSale(q) && balance(state, q) <= 0;
export const isInvoiced = (q: Quote) => q.invoice !== null;
export const isDelivered = (q: Quote) => isSale(q) && q.lines.every((l) => l.delivered >= l.qty);
export const isDone = (state: State, q: Quote) => isPaid(state, q) && isInvoiced(q) && isDelivered(q);
export const missingComplements = (q: Quote) =>
  q.invoice?.method === "PPD" ? q.payments.filter((p) => !p.complement).length : 0;

export type Pending = "aceptar" | "cobrar" | "facturar" | "entregar";

export function isPending(state: State, q: Quote, kind: Pending) {
  if (kind === "aceptar") return q.status === "enviada";
  if (!isSale(q)) return false;
  if (kind === "cobrar") return !isPaid(state, q);
  if (kind === "facturar") return !isInvoiced(q);
  return !isDelivered(q);
}

const labels: Record<QuoteStatus, { label: string; tone: string }> = {
  borrador: { label: "Borrador", tone: "estado-inicial" },
  enviada: { label: "Enviada", tone: "estado-curso" },
  aceptada: { label: "Aceptada", tone: "estado-firme" },
  entregada: { label: "Entregada", tone: "estado-firme" },
  facturada: { label: "Facturada", tone: "estado-firme" },
  cobrada: { label: "Cobrada", tone: "estado-firme" },
};

export const statusOf = (state: State, q: Quote) =>
  isDone(state, q) ? { label: "Completada", tone: "estado-completo" } : labels[q.status];

/** Cuántas piezas de un lote cubren lo que pide cada partida, de la caducidad más próxima a la más lejana. */
function takeFromLots(products: Product[], lines: Line[]) {
  const next = products.map((p) => ({ ...p, lots: p.lots.map((lot) => ({ ...lot })) }));
  const assigned = lines.map((l) => {
    let left = l.qty;
    const used: { id: string; qty: number }[] = [];
    for (const lot of next.find((p) => p.ref === l.ref)?.lots ?? []) {
      const take = Math.min(left, lot.stock);
      if (take <= 0) continue;
      lot.stock -= take;
      left -= take;
      used.push({ id: lot.id, qty: take });
    }
    return { ...l, lots: used };
  });
  return { products: next, lines: assigned };
}

export type Action =
  | { type: "crear"; client: string; lines: { ref: string; qty: number }[] }
  | { type: "enviar"; folio: string }
  | { type: "aceptar"; folio: string }
  | { type: "cobrar"; folio: string; amount: number; form: FormaDePago; reference: string }
  | { type: "facturar"; folio: string; method: PaymentMethod; usage: string }
  | { type: "complementos"; folio: string }
  | { type: "entregar"; folio: string; tracking: string; receivedBy: string }
  | { type: "recibir"; order: string }
  | { type: "reiniciar" };

const nextFolio = (state: State) => `C-0${773 + state.created}`;
export const upcomingFolio = nextFolio;

export function reducer(state: State, action: Action): State {
  const change = (folio: string, edit: (q: Quote) => Quote): State => ({
    ...state,
    quotes: state.quotes.map((q) => (q.folio === folio ? edit(q) : q)),
  });

  switch (action.type) {
    case "reiniciar":
      return initialState();
    case "crear":
      return {
        ...state,
        created: state.created + 1,
        quotes: [
          {
            folio: nextFolio(state),
            client: action.client,
            date: TODAY,
            status: "borrador",
            lines: action.lines.map((l) => line(l.ref, l.qty, "", 0)),
            payments: [],
            invoice: null,
            shipment: null,
          },
          ...state.quotes,
        ],
      };
    case "enviar":
      return change(action.folio, (q) => (q.status === "borrador" ? { ...q, status: "enviada" } : q));
    case "aceptar": {
      const quote = state.quotes.find((q) => q.folio === action.folio);
      if (!quote || isSale(quote)) return state;
      const { products, lines } = takeFromLots(state.products, quote.lines);
      return { ...change(action.folio, (q) => ({ ...q, status: "aceptada", lines })), products };
    }
    case "cobrar":
      return change(action.folio, (q) => {
        const amount = Math.min(balance(state, q), round(action.amount));
        if (amount <= 0) return q;
        const next = {
          ...q,
          payments: [...q.payments, payment(amount, TODAY, action.form, action.reference)],
        };
        return isPaid(state, next) ? { ...next, status: "cobrada" } : next;
      });
    case "facturar": {
      const stamped = change(action.folio, (q) =>
        q.invoice
          ? q
          : {
              ...q,
              status: "facturada",
              invoice: { serie: `A-${1044 + state.stamped}`, date: TODAY, age: 0, method: action.method, usage: action.usage },
            },
      );
      return { ...stamped, stamped: state.stamped + 1 };
    }
    case "complementos":
      return change(action.folio, (q) => ({ ...q, payments: q.payments.map((p) => ({ ...p, complement: true })) }));
    case "entregar":
      return change(action.folio, (q) => ({
        ...q,
        status: "entregada",
        lines: q.lines.map((l) => ({ ...l, delivered: l.qty })),
        shipment: {
          carrier: action.tracking ? "Paquetería" : "Entrega local",
          tracking: action.tracking,
          receivedBy: action.receivedBy,
          date: TODAY,
        },
      }));
    case "recibir":
      return { ...state, orders: state.orders.map((o) => (o.id === action.order ? { ...o, received: true } : o)) };
  }
}

// ——— Recorrido guiado ———

export type GuideStep = { key: Pending; label: string; done: boolean };

export function guide(state: State): { steps: GuideStep[]; next: Pending | null; hint: string } {
  const quote = state.quotes.find((q) => q.folio === GUIDED)!;
  const steps: GuideStep[] = [
    { key: "aceptar", label: "Aceptar", done: isSale(quote) },
    { key: "entregar", label: "Entregar", done: isDelivered(quote) },
    { key: "facturar", label: "Facturar", done: isInvoiced(quote) },
    { key: "cobrar", label: "Cobrar", done: isPaid(state, quote) },
  ];
  const next = steps.find((s) => !s.done)?.key ?? null;
  const hints: Record<Pending, string> = {
    aceptar: `El cliente dijo que sí. Marque la ${GUIDED} como aceptada.`,
    entregar: "Las piezas ya salieron del inventario. Registre la entrega con su lote.",
    facturar: "Falta la factura. Tímbrela desde la misma venta.",
    cobrar: "Solo falta el dinero. Registre el cobro, completo o en abonos.",
  };
  return {
    steps,
    next,
    hint: next ? hints[next] : "Venta completada: entregada, facturada y cobrada. Siga explorando.",
  };
}
