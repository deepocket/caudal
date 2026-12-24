import { audience, market } from "@/lib/audience";
import { caseStudy } from "@/lib/case-study";
import { collections } from "@/lib/collections";
import { faq } from "@/lib/faq";
import { flowStages } from "@/lib/flow-stages";
import { included, includedSummary, planLines, pricingSummary } from "@/lib/pricing";
import { productModules } from "@/lib/product-content";
import { hasPhone, site } from "@/lib/site";

// Plain-text versions of the landing for AI agents and answer engines:
// /llms.txt (the llmstxt.org summary) and /index.md (the whole page). Both
// are built from the same data the page renders, so they never drift.

const link = (hash: string) => `${site.url}/${hash}`;

const contactLines = () =>
  [
    `- [Agendar demo](${link("#contacto")}): formulario con nombre de la empresa, contacto, teléfono y correo.`,
    hasPhone ? `- Teléfono: ${site.phone.display} (${site.phone.e164})` : null,
    `- Correo: ${site.email}`,
    `- Sitio: ${site.url}`,
  ].filter(Boolean);

const terms = (rows: readonly { term: string; detail: string }[]) =>
  rows.map((row) => `- **${row.term}.** ${row.detail}`);

export function llmsTxt() {
  return [
    `# ${site.name}`,
    "",
    `> ${site.seo.description}`,
    "",
    `${site.name} es un CRM y ERP para distribuidoras de material quirúrgico y equipo médico en México. Nació dentro de ArtroConfort, una distribuidora de artroscopía en San Luis Potosí, que opera con él todos los días. Está en español, factura CFDI 4.0 ante el SAT y funciona en el navegador de la computadora y del celular.`,
    "",
    "## Qué hace",
    "",
    ...productModules.map((module) => `- [${module.name}](${link("#artroconfort")}): ${module.description}`),
    "",
    "## Cómo se cobra con Caudal",
    "",
    ...terms(collections),
    "",
    "## Para quién",
    "",
    market,
    "",
    ...terms(audience),
    "",
    `## Cómo lo usa ${caseStudy.company}`,
    "",
    `${caseStudy.intro} ${caseStudy.figure.value} ${caseStudy.figure.label}`,
    "",
    "## Precios",
    "",
    ...planLines.map((line) => `- ${line}`),
    `- ${includedSummary}`,
    "",
    "## Preguntas frecuentes",
    "",
    ...faq.map((item) => `- [${item.question}](${link("#preguntas")}): ${item.answer}`),
    "",
    "## Contacto",
    "",
    ...contactLines(),
    "",
    "## Optional",
    "",
    `- [Página completa en Markdown](${site.url}/index.md): todo el contenido del sitio en un solo documento.`,
    `- [Demo interactivo](${link("#demo")}): el CRM con datos de ejemplo; se puede aceptar, entregar, facturar y cobrar una venta.`,
    "",
  ].join("\n");
}

export function pageMarkdown() {
  return [
    `# ${site.name}: ${site.headline}`,
    "",
    site.description,
    "",
    `[Agendar demo](${link("#contacto")})${hasPhone ? `. Teléfono: ${site.phone.display}` : ""}`,
    "",
    "## Demo interactivo",
    "",
    `En ${link("#demo")} se puede usar una versión simplificada del CRM, con datos de ejemplo: ocho pantallas y una venta, la C-0771, que se acepta, se entrega, se factura y se cobra. En Caudal el CFDI se timbra ante el SAT y cada movimiento queda en la bitácora.`,
    "",
    "## Cómo funciona",
    "",
    ...flowStages.map(
      (stage, index) => `${index + 1}. **${stage.name}.** ${stage.detail} La cotización queda como *${stage.status}*.`,
    ),
    "",
    "Cuando está cobrada, facturada y entregada, la venta queda *Completada*.",
    "",
    `## Cómo lo usa ${caseStudy.company} y qué incluye`,
    "",
    `${caseStudy.phrase} ${caseStudy.intro}`,
    "",
    ...productModules.flatMap((module) => [
      `### ${module.name}`,
      "",
      module.description,
      "",
      ...module.bullets.map((bullet) => `- ${bullet}`),
      "",
    ]),
    `**${caseStudy.figure.value}** ${caseStudy.figure.label}`,
    "",
    "## Cobranza",
    "",
    "Quién le debe, cuánto y desde cuándo. Caudal lleva cada forma en que le pagan:",
    "",
    ...terms(collections),
    "",
    "## Para quién",
    "",
    market,
    "",
    ...terms(audience),
    "",
    "## Precios",
    "",
    pricingSummary,
    "",
    ...planLines.map((line) => `- ${line}`),
    "",
    "### En todos los planes",
    "",
    ...terms(included),
    "",
    "## Preguntas frecuentes",
    "",
    ...faq.flatMap((item) => [`### ${item.question}`, "", item.answer, ""]),
    "## Contacto",
    "",
    "Agende una demo. Le mostramos una venta como las suyas, de la cotización al cobro.",
    "",
    ...contactLines(),
    "",
  ].join("\n");
}
