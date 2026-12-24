// Questions a distributor asks before a demo, answered only with what the
// product does today. Shown on the page, in FAQPage structured data and in the
// Markdown version agents read, so all three always match.

import { includedSummary, pricingSummary } from "@/lib/pricing";

export const faq = [
  {
    question: "¿Qué es Caudal?",
    answer:
      "Es un sistema para distribuidoras de material quirúrgico en México. Junta en un solo lugar cotizaciones, compras, inventario con lote y caducidad, entregas, facturación CFDI 4.0 y cobranza.",
  },
  {
    question: "¿Sirve para un hospital o un consultorio?",
    answer:
      "Caudal está hecho para quien les vende. Para una distribuidora, el hospital, la clínica y el cirujano son sus clientes, y así aparecen en el sistema.",
  },
  {
    question: "¿Caudal timbra facturas CFDI 4.0?",
    answer:
      "Sí. La factura se timbra desde la misma venta, a través de un proveedor autorizado de certificación (PAC). Maneja PUE y PPD, complementos de pago, notas de crédito, cancelaciones con el motivo del SAT y refacturación.",
  },
  {
    question: "¿Puedo registrar pagos parciales?",
    answer:
      "Sí. Cada abono guarda su monto, fecha, forma de pago y referencia, y el saldo se actualiza al momento. Si la factura es PPD, cada pago lleva su complemento.",
  },
  {
    question: "¿Cómo controla los lotes y las caducidades?",
    answer:
      "Cada lote se registra con su caducidad, y la cámara del teléfono puede leer el código GS1 de la caja. Al aceptar una venta sale primero lo que caduca antes. Cada pieza entregada queda ligada a su lote, a su cliente y a su cotización.",
  },
  {
    question: "¿Sirve si compro en dólares?",
    answer:
      "Sí. Suba el PDF de la factura de su proveedor, aunque esté en inglés. Caudal lee las partidas, las traduce, las convierte a pesos con su tipo de cambio y crea los lotes en su inventario. Usted revisa y guarda.",
  },
  {
    question: "¿Funciona en el celular?",
    answer: "Sí. Caudal funciona en el navegador de la computadora y del celular. No hay que instalar nada.",
  },
  {
    question: "¿Quién está detrás de Caudal?",
    answer:
      "Caudal nació dentro de ArtroConfort, una distribuidora de equipo y accesorios para artroscopía en San Luis Potosí, que opera con él todos los días desde febrero de 2026.",
  },
  {
    question: "¿Cuánto cuesta?",
    answer: `${pricingSummary} En la demo vemos cuál le conviene.`,
  },
  {
    question: "¿Qué incluye cada plan?",
    answer: includedSummary,
  },
] as const;
