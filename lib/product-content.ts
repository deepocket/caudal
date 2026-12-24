// One source for what the product does, used by the page, the structured data
// and the Markdown version agents read. Every claim maps to shipped code in
// caudal-app; planned features stay out until they ship.

export type ProductModule = {
  key: string;
  name: string;
  /** What it solves, as the title of its card on the page. */
  claim: string;
  /** What a distributor like ArtroConfort runs with it. */
  description: string;
  bullets: readonly string[];
};

export const productModules: readonly ProductModule[] = [
  {
    key: "inventario",
    name: "Productos e inventario",
    claim: "La cámara lee la caja por usted.",
    description: "El catálogo con existencias, lote, caducidad y precio de venta de cada referencia.",
    bullets: [
      "La cámara del teléfono lee el código GS1 de la caja",
      "Aviso de lo caducado y de lo que caduca en 90 días",
      "Cuántos días alcanza lo que hay de cada producto",
      "A qué cliente y en qué cotización salió cada lote",
    ],
  },
  {
    key: "cotizaciones",
    name: "Cotizaciones y ventas",
    claim: "Arme la cotización y vea el total al momento.",
    description: "Cada venta con su folio, desde que se envía hasta que se completa.",
    bullets: [
      "Plantillas para cotizar un sistema completo de una vez",
      "PDF con la condición y el lote de cada pieza",
      "Cobro, factura y entrega se registran por separado, en el orden en que pasen",
      "Bitácora con cada cambio",
    ],
  },
  {
    key: "entregas",
    name: "Entregas",
    claim: "Cada pieza sale con su lote y su número de guía.",
    description: "Qué falta entregar, con qué lote salió cada pieza y quién la recibió.",
    bullets: [
      "Entregas en partes: cuánto salió y cuánto falta",
      "Número de guía y rastreo de la paquetería dentro del sistema",
      "Lo que toca empacar, lo que toca entregar y lo que va en camino",
    ],
  },
  {
    key: "facturacion",
    name: "Facturación",
    claim: "Los errores salen antes de timbrar.",
    description: "El CFDI 4.0 sale de la venta, sin volver a capturar los datos del cliente.",
    bullets: [
      "Revisión antes de timbrar",
      "Complementos de pago para PPD, con su fecha límite",
      "Notas de crédito, cancelación con el motivo del SAT y refacturación",
      "Datos fiscales leídos de la Constancia de Situación Fiscal",
    ],
  },
  {
    key: "cobranza",
    name: "Cobranza",
    claim: "Quién debe, cuánto y desde cuándo.",
    description: "Quién debe, cuánto y desde cuándo. Los estados de cuenta salen por correo.",
    bullets: [
      "Abonos con el saldo al momento",
      "Vencido a más de 30, 60 y 90 días",
      "Estados de cuenta a varios clientes a la vez",
      "Saldos en pesos y en dólares, por separado",
    ],
  },
  {
    key: "compras",
    name: "Compras",
    claim: "Suba la factura y las piezas entran a su inventario.",
    description: "Lo que se pidió, su número de guía y cuándo llega.",
    bullets: [
      "Suba el PDF de la factura y Caudal lee cada partida, aunque esté en inglés",
      "Dólares a pesos con el tipo de cambio que usted define",
      "Lote, caducidad y cantidad de cada partida, directo al inventario",
    ],
  },
  {
    key: "dashboard",
    name: "Dashboard y reportes",
    claim: "Ventas, ingresos y compras del mes, en una pantalla.",
    description: "Ventas, ingresos, compras y margen en una pantalla.",
    bullets: [
      "Pendientes por facturar, cobrar y entregar",
      "Cada persona arma sus propios tableros",
      "Un botón para ocultar los montos en pantalla",
    ],
  },
  {
    key: "equipo",
    name: "Tareas y notas",
    claim: "Quién hace qué, y para cuándo.",
    description: "Quién hace qué y para cuándo, junto a la venta.",
    bullets: [
      "Tareas con responsable, fecha y archivos",
      "Correo a la persona cuando se le asigna una tarea",
      "Rendimiento de cada persona en Reportes",
    ],
  },
];

export function productModule(key: string): ProductModule {
  const found = productModules.find((module) => module.key === key);
  if (!found) throw new Error(`Unknown product module: ${key}`);
  return found;
}
