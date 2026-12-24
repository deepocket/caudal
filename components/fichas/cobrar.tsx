"use client";

import { useState } from "react";
import { Check, Mail } from "lucide-react";
import { balance, clientOf, initialState, isPending } from "@/components/crm-demo/model";
import { Boton, Estado, Hoja, Monto, money } from "@/components/fichas/piezas";
import type { CollectionKey } from "@/lib/collections";
import { cn } from "@/lib/utils";

// Una ficha por cada forma de cobrar. Los saldos salen del mismo modelo que el
// demo, para que la página y el programa nunca digan cosas distintas.

const demo = initialState();
const receivables = demo.quotes
  .filter((quote) => isPending(demo, quote, "cobrar"))
  .map((quote) => ({ client: clientOf(quote).name, age: quote.invoice?.age ?? null, due: balance(demo, quote) }))
  .sort((a, b) => (b.age ?? -1) - (a.age ?? -1));
const owed = receivables.reduce((sum, row) => sum + row.due, 0);
const SALE = 13920;

const rowClass = "flex items-center justify-between gap-4 py-3";
const big = "font-display text-[clamp(2.5rem,1.9rem+2.4vw,3.75rem)] leading-tight font-light tracking-[-0.035em] tabular-nums";

function Vencido() {
  return (
    <>
      <p className="text-[15px] text-muted-foreground">Le deben en total</p>
      <p className={big}>{money(owed)}</p>
      <ul className="mt-3 divide-y border-y">
        {receivables.map((row, i) => (
          <li key={row.client} className="py-3">
            <div className="flex items-baseline justify-between gap-4 text-[15px]">
              <span className="font-medium">{row.client}</span>
              <span className="tabular-nums">{money(row.due)}</span>
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-sm text-muted-foreground">
              <span aria-hidden className="relative h-1.5 flex-1 rounded-full bg-secondary">
                {[30, 60].map((mark) => (
                  <span key={mark} className="absolute inset-y-0 w-px bg-background" style={{ left: `${(mark / 90) * 100}%` }} />
                ))}
                <span
                  className="absolute inset-y-0 left-0 origin-left animate-[avance_0.8s_var(--ease-salida)_both] rounded-full bg-foreground"
                  style={{ width: `${((row.age ?? 0) / 90) * 100}%`, animationDelay: `${i * 90}ms` }}
                />
              </span>
              <span className={cn("w-[5.5rem] text-right tabular-nums", (row.age ?? 0) > 30 && "font-medium text-foreground")}>
                {row.age === null ? "Sin factura" : `${row.age} días`}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Contado() {
  return (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[15px] text-muted-foreground">Factura A-1044, PUE</p>
        <Estado tone="estado-firme">Cobrada</Estado>
      </div>
      <p className={big}>{money(SALE)}</p>
      <dl className="mt-3 divide-y border-y text-[15px]">
        <div className={rowClass}><dt className="text-muted-foreground">Un solo pago</dt><dd>15/12/2026</dd></div>
        <div className={rowClass}><dt className="text-muted-foreground">Transferencia</dt><dd>SPEI 903311</dd></div>
        <div className={rowClass}><dt className="text-muted-foreground">Saldo</dt><dd className="font-medium">$0.00</dd></div>
      </dl>
    </>
  );
}

function Credito() {
  const parts = [
    { date: "15/12/2026", limit: "05/01/2027" },
    { date: "14/01/2027", limit: "05/02/2027" },
  ];
  return (
    <>
      <p className="text-[15px] text-muted-foreground">Factura A-1044, PPD</p>
      <p className={big}>{money(SALE)}</p>
      <ol className="mt-3 border-t pt-4">
        {parts.map((part, i) => (
          <li key={part.date} className="relative animate-in pb-5 pl-8 duration-500 fade-in fill-mode-both last:pb-0" style={{ animationDelay: `${i * 160}ms` }}>
            <span aria-hidden className="absolute top-1 left-0 grid size-5 place-items-center rounded-full bg-foreground text-background">
              <Check className="size-3" strokeWidth={2.5} />
            </span>
            {i === 0 ? <span aria-hidden className="absolute top-6 bottom-0 left-[9.5px] w-px bg-foreground/40" /> : null}
            <p className="flex justify-between gap-4 text-[15px] font-medium tabular-nums">
              <span>Pago {i + 1}, {part.date}</span>
              <span>{money(SALE / 2)}</span>
            </p>
            <p className="text-sm text-muted-foreground tabular-nums">
              Complemento timbrado. Fecha límite: {part.limit}
            </p>
          </li>
        ))}
      </ol>
    </>
  );
}

function Abonos() {
  const [count, setCount] = useState(1);
  const each = SALE / 4;
  const left = SALE - each * count;
  const dates = ["15/12/2026", "22/12/2026", "29/12/2026", "05/01/2027"];
  return (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[15px] text-muted-foreground">Saldo de la C-0771</p>
        <Estado tone={left === 0 ? "estado-firme" : "estado-curso"}>{left === 0 ? "Cobrada" : "Por cobrar"}</Estado>
      </div>
      <p className={big}><Monto value={left} /></p>
      <span aria-hidden className="mt-2 block h-2 overflow-hidden rounded-full bg-secondary">
        <span
          className="block h-full origin-left rounded-full bg-foreground transition-transform duration-500 ease-salida"
          style={{ transform: `scaleX(${count / 4})` }}
        />
      </span>
      <ul className="mt-3 divide-y border-b text-[15px]">
        {dates.slice(0, count).map((date) => (
          <li key={date} className="flex h-10 animate-in items-center justify-between gap-4 duration-300 fade-in slide-in-from-top-2 tabular-nums">
            <span className="text-muted-foreground">{date}, transferencia</span>
            {money(each)}
          </li>
        ))}
      </ul>
      <Boton solid={left > 0} className="mt-4 w-full" onClick={() => setCount(left > 0 ? count + 1 : 1)}>
        {left > 0 ? `Registrar abono de ${money(each)}` : "Empezar de nuevo"}
      </Boton>
    </>
  );
}

function Formas() {
  const payments = [
    { form: "Transferencia", reference: "SPEI 903311", amount: 6000 },
    { form: "Cheque", reference: "Cheque 0412", amount: 4500 },
    { form: "Tarjeta", reference: "Terminada en 4021", amount: 2420 },
    { form: "Efectivo", reference: "Recibo 118", amount: 1000 },
  ];
  const [voided, setVoided] = useState<number | null>(null);
  const sum = payments.reduce((total, payment, i) => (i === voided ? total : total + payment.amount), 0);
  return (
    <>
      <p className="text-[15px] text-muted-foreground">Cobrado de la C-0771</p>
      <p className={big}><Monto value={sum} /></p>
      <ul className="mt-3 divide-y border-y text-[15px]">
        {payments.map((payment, i) => {
          const off = voided === i;
          return (
            <li key={payment.form} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className={cn("font-medium transition-colors", off && "text-muted-foreground line-through")}>{payment.form}, {money(payment.amount)}</p>
                <p className="text-sm text-muted-foreground">{off ? "Anulado: referencia equivocada" : payment.reference}</p>
              </div>
              <Boton className="px-3" aria-label={`${off ? "Restaurar" : "Anular"} ${payment.form}`} onClick={() => setVoided(off ? null : i)}>
                {off ? "Restaurar" : "Anular"}
              </Boton>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Monedas() {
  const sides = [
    { label: "En pesos", total: money(owed), rows: receivables.slice(0, 3).map((row) => [row.client, money(row.due)]) },
    { label: "En dólares", total: "US$2,340.00", rows: [["Clínica del Parque", "US$1,480.00"], ["Hospital San Rafael", "US$860.00"]] },
  ];
  return (
    <div className="space-y-6">
      {sides.map((side) => (
        <div key={side.label}>
          <p className="text-[15px] text-muted-foreground">{side.label}</p>
          <p className="font-display text-[clamp(2.25rem,1.8rem+1.6vw,3rem)] leading-tight font-light tracking-[-0.03em] tabular-nums">{side.total}</p>
          <dl className="mt-1.5 divide-y border-y text-[15px]">
            {side.rows.map(([client, amount]) => (
              <div key={client} className="flex h-9 items-center justify-between gap-4">
                <dt className="truncate text-muted-foreground">{client}</dt>
                <dd className="tabular-nums">{amount}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

function Estados() {
  const [picked, setPicked] = useState(receivables.map((_, i) => i < 3));
  const [sent, setSent] = useState(false);
  const count = picked.filter(Boolean).length;
  return (
    <>
      <p className="text-[15px] font-medium">Elija a quién mandarle su estado de cuenta</p>
      <ul className="mt-3 divide-y border-y">
        {receivables.map((row, i) => (
          <li key={row.client}>
            <label className="flex min-h-[3.25rem] cursor-pointer items-center gap-3 py-2 text-[15px]">
              <input
                type="checkbox"
                checked={picked[i]}
                disabled={sent}
                onChange={() => setPicked(picked.map((value, n) => (n === i ? !value : value)))}
                className="size-5 shrink-0 accent-foreground"
              />
              <span className="min-w-0 flex-1">{row.client}</span>
              {sent && picked[i] ? (
                <span className="animate-in duration-300 fade-in zoom-in-90" style={{ animationDelay: `${i * 90}ms` }}>
                  <Estado tone="estado-completo">Enviado</Estado>
                </span>
              ) : (
                <span className="text-muted-foreground tabular-nums">{money(row.due)}</span>
              )}
            </label>
          </li>
        ))}
      </ul>
      <Boton solid={!sent} disabled={count === 0} className="mt-4 w-full" onClick={() => setSent(!sent)}>
        {sent ? "Empezar de nuevo" : <><Mail aria-hidden /> Enviar {count} {count === 1 ? "PDF" : "PDF por correo"}</>}
      </Boton>
    </>
  );
}

const cards: Record<CollectionKey, () => React.ReactNode> = {
  vencido: Vencido,
  contado: Contado,
  credito: Credito,
  abonos: Abonos,
  formas: Formas,
  monedas: Monedas,
  estados: Estados,
};

export function Cobro({ kind }: { kind: CollectionKey }) {
  const Card = cards[kind];
  return (
    <Hoja key={kind} className="animate-in p-5 duration-300 ease-salida fade-in slide-in-from-bottom-3 sm:p-7">
      <Card />
    </Hoja>
  );
}
