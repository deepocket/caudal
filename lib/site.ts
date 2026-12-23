export const site = {
  name: "Caudal",
  wordmark: "caudal",
  claim: "De la cotización al cobro, sin fugas.",
  /** The page's main phrase: what Caudal is, in one line. */
  headline: "El sistema para administrar una distribuidora de material quirúrgico.",
  description:
    "Cotice, compre, entregue con lote, facture y cobre en un solo lugar. Hecho en México, dentro de una distribuidora de artroscopía.",
  // What people in Mexico search for, kept within Google's title and snippet lengths.
  seo: {
    title: "Caudal, CRM para distribuidoras de material quirúrgico en México",
    description:
      "Cotice, compre, entregue con lote y caducidad, timbre CFDI 4.0 y cobre en un solo sistema. Hecho dentro de una distribuidora mexicana. Pruebe el demo.",
    keywords: [
      "CRM para distribuidoras médicas",
      "software para distribuidoras de material quirúrgico",
      "ERP para distribuidoras de insumos médicos",
      "sistema de cotizaciones para insumos médicos",
      "control de lotes y caducidades",
      "trazabilidad de dispositivos médicos",
      "facturación CFDI 4.0",
      "complemento de pago",
      "cobranza para distribuidoras",
      "distribuidoras de artroscopía y ortopedia",
      "México",
    ],
  },
  email: "hola@trycaudal.com",
  /**
   * Sales line for call leads, in E.164 (e.g. "+524441234567") plus how it reads.
   * While empty, every call button and the phone in structured data stay hidden.
   */
  phone: { e164: "", display: "" },
  // Every "Agendar demo" lands on the lead form.
  demoHref: "#contacto",
  // Vercel serves www as the primary domain (the apex redirects there), so
  // canonical URLs, sitemap and structured data must use it too.
  url: "https://www.trycaudal.com",
  /** How the domain reads on the page. */
  domain: "trycaudal.com",
  locale: "es-MX",
} as const;

export const hasPhone = site.phone.e164.length > 0;
