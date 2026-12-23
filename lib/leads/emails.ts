import "server-only";

import type { LeadValues } from "@/lib/leads/types";
import { site } from "@/lib/site";

// Plain HTML emails: table layout and inline styles, because email clients strip
// most CSS. Gmail and Outlook don't render SVG, so the wordmark is a PNG traced
// from the locked vector (public/email), with text alt for clients that block images.

// One ink on a white sheet, like the page and ArtroConfort's documents.
const colors = {
  ink: "#1f3a1d",
  muted: "#4f6b4a",
  line: "#dce2db",
};

// "light only" keeps Apple Mail from darkening the email. Gmail's and Outlook's
// apps darken it anyway, so the wordmark carries a light halo that only shows on
// their dark ground.
const wordmark = { width: 92, height: 28 };

const font = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escaped, with the visitor's own line breaks kept. */
function html(value: string) {
  return escapeHtml(value).replace(/\n/g, "<br>");
}

function rows(lead: LeadValues) {
  const fields: [string, string][] = [
    ["Empresa", lead.empresa],
    ["Contacto", lead.contacto],
    ["Teléfono", lead.telefono],
    ["Correo", lead.correo],
  ];
  if (lead.extra) fields.push(["Su operación", lead.extra]);
  return fields;
}

function table(lead: LeadValues) {
  return rows(lead)
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:12px 0;border-top:1px solid ${colors.line};width:120px;vertical-align:top;font-size:13px;color:${colors.muted};">${label}</td>
          <td style="padding:12px 0;border-top:1px solid ${colors.line};vertical-align:top;font-size:15px;color:${colors.ink};">${html(value)}</td>
        </tr>`,
    )
    .join("");
}

function layout({ preheader, body }: { preheader: string; body: string }) {
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light only">
    <meta name="supported-color-schemes" content="light only">
    <style>
      :root { color-scheme: light only; supported-color-schemes: light only; }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#ffffff;font-family:${font};">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
            <tr>
              <td style="padding:0 4px 20px;">
                <img src="${site.url}/email/caudal-wordmark.png" width="${wordmark.width}" height="${wordmark.height}" alt="caudal" style="display:block;border:0;width:${wordmark.width}px;height:${wordmark.height}px;font-size:24px;font-weight:700;color:${colors.ink};">
              </td>
            </tr>
            <tr>
              <td style="border-top:1px solid ${colors.ink};padding:28px 4px 32px;">
                ${body}
              </td>
            </tr>
            <tr>
              <td style="border-top:1px solid ${colors.line};padding:16px 4px 0;font-size:12px;line-height:1.5;color:${colors.muted};">
                Caudal. De la cotización al cobro, sin fugas. trycaudal.com
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function textRows(lead: LeadValues) {
  return rows(lead)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

/** Internal notice for the Caudal team. Reply-to is the lead, so answering writes to them. */
export function ownerNotification(lead: LeadValues, receivedAt: Date) {
  const when = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Mexico_City",
  }).format(receivedAt);

  return {
    subject: `Nuevo contacto: ${lead.empresa}`,
    html: layout({
      preheader: `${lead.contacto} de ${lead.empresa} pidió una demo.`,
      body: `
        <p style="margin:0 0 6px;font-size:13px;color:${colors.muted};">Solicitud de demo, ${escapeHtml(when)}</p>
        <h1 style="margin:0 0 20px;font-size:26px;line-height:1.2;font-weight:300;letter-spacing:-0.02em;color:${colors.ink};">${escapeHtml(lead.empresa)} quiere ver Caudal</h1>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${table(lead)}</table>
        <p style="margin:24px 0 0;font-size:14px;line-height:1.5;color:${colors.muted};">Responde a este correo para escribirle directamente a ${escapeHtml(lead.contacto)}.</p>`,
    }),
    text: `Solicitud de demo, ${when}\n\n${textRows(lead)}\n\nResponde a este correo para escribirle directamente a ${lead.contacto}.`,
  };
}

/** Confirmation for the person who filled the form. Never mentions internal addresses. */
export function leadConfirmation(lead: LeadValues, { canReply }: { canReply: boolean }) {
  const replyLine = canReply
    ? "Si quiere agregar algo, responda a este correo."
    : "";

  return {
    subject: "Caudal recibió su solicitud",
    html: layout({
      preheader: "Recibimos sus datos. Nos comunicaremos con usted para agendar la demo.",
      body: `
        <h1 style="margin:0 0 16px;font-size:26px;line-height:1.2;font-weight:300;letter-spacing:-0.02em;color:${colors.ink};">Hola, ${escapeHtml(lead.contacto)}</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${colors.ink};">Gracias por su interés en Caudal. Recibimos los datos de ${escapeHtml(lead.empresa)} y nos comunicaremos con usted para agendar la demo. Le mostraremos una venta como las suyas, de la cotización al cobro.</p>
        <p style="margin:24px 0 4px;font-size:13px;color:${colors.muted};">Lo que nos compartió</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${table(lead)}</table>
        ${replyLine ? `<p style="margin:24px 0 0;font-size:14px;line-height:1.5;color:${colors.muted};">${replyLine}</p>` : ""}`,
    }),
    text: `Hola, ${lead.contacto}\n\nGracias por su interés en Caudal. Recibimos los datos de ${lead.empresa} y nos comunicaremos con usted para agendar la demo. Le mostraremos una venta como las suyas, de la cotización al cobro.\n\nLo que nos compartió:\n${textRows(lead)}${replyLine ? `\n\n${replyLine}` : ""}\n\nCaudal. De la cotización al cobro, sin fugas. trycaudal.com`,
  };
}
