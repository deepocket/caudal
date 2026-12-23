// The five steps of a sale, as the page shows them and agents read them.
// `status` is the state the quote is left in, with the app's own labels.
export const flowStages = [
  {
    name: "Cotización",
    detail:
      "Elija el cliente y los productos de su catálogo. La cotización sale en PDF, con la condición y el lote de cada pieza.",
    status: "Enviada",
  },
  {
    name: "Apartado",
    detail:
      "Cuando el cliente acepta, las piezas salen de lo disponible. Primero el lote que caduca antes.",
    status: "Aceptada",
  },
  {
    name: "Entrega",
    detail:
      "Cada pieza sale con su lote, su guía y quién la recibió. Si la entrega va en partes, lo que falta queda a la vista.",
    status: "Entregada",
  },
  {
    name: "Factura",
    detail:
      "El CFDI 4.0 se timbra desde la misma venta. Antes, Caudal revisa los datos que el SAT rechazaría.",
    status: "Facturada",
  },
  {
    name: "Cobro",
    detail:
      "Registre el pago completo o por abonos. El saldo se actualiza al momento y cada cliente recibe su estado de cuenta.",
    status: "Cobrada",
  },
] as const;
