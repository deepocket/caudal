// How a distributor collects with Caudal: what is owed and every way a client
// can pay. Each row maps to shipped behavior in the app; `key` picks its card
// and `short` is its button on phones.
export const collections = [
  {
    key: "vencido",
    short: "Lo vencido",
    term: "Lo vencido",
    detail: "Lo que pasa de 30, 60 y 90 días, con el cliente y la factura de cada saldo.",
  },
  {
    key: "contado",
    short: "De contado",
    term: "De contado",
    detail: "Un solo pago. La factura sale con método PUE y la venta queda cobrada.",
  },
  {
    key: "credito",
    short: "A crédito",
    term: "A crédito o en parcialidades",
    detail:
      "La factura sale con método PPD. Cada pago lleva su complemento, con la fecha límite que marca el SAT.",
  },
  {
    key: "abonos",
    short: "Por abonos",
    term: "Por abonos",
    detail:
      "Cada abono guarda monto, fecha, forma de pago y referencia. El saldo que resta se ve al momento.",
  },
  {
    key: "formas",
    short: "Formas de pago",
    term: "Transferencia, cheque, tarjeta o efectivo",
    detail: "La forma de pago queda en cada cobro. Un abono no se borra: se anula y se anota el motivo.",
  },
  {
    key: "monedas",
    short: "Pesos y dólares",
    term: "En pesos o en dólares",
    detail: "Los saldos de cada moneda se llevan por separado.",
  },
  {
    key: "estados",
    short: "Estados de cuenta",
    term: "Estados de cuenta",
    detail: "Un PDF por cliente, por correo y a varios clientes a la vez.",
  },
] as const;

export type CollectionKey = (typeof collections)[number]["key"];
