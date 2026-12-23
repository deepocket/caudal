// How a distributor collects with Caudal: every way a client can pay and what
// the system does with it. Each row maps to shipped behavior in the app.
export const collections = [
  {
    term: "De contado",
    detail: "Un solo pago. La factura sale con método PUE y la venta queda cobrada.",
  },
  {
    term: "A crédito o en parcialidades",
    detail:
      "La factura sale con método PPD. Cada pago lleva su complemento, con la fecha límite que marca el SAT.",
  },
  {
    term: "Por abonos",
    detail:
      "Cada abono guarda monto, fecha, forma de pago y referencia. El saldo que resta se ve al momento.",
  },
  {
    term: "Transferencia, cheque, tarjeta o efectivo",
    detail: "La forma de pago queda en cada cobro. Un abono no se borra: se anula y se anota el motivo.",
  },
  {
    term: "En pesos o en dólares",
    detail: "Los saldos de cada moneda se llevan por separado.",
  },
  {
    term: "Lo vencido",
    detail: "Lo que pasa de 30, 60 y 90 días, con el cliente y la factura de cada saldo.",
  },
  {
    term: "Estados de cuenta",
    detail: "Un PDF por cliente, por correo y a varios clientes a la vez.",
  },
] as const;
