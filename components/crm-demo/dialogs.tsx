"use client";

import { useState } from "react";
import { Check, Minus, Plus, Trash2 } from "lucide-react";
import {
  TODAY,
  balance,
  clientOf,
  clients,
  formasDePago,
  iva,
  lotLabel,
  paid,
  productOf,
  stockOf,
  subtotal,
  total,
  upcomingFolio,
  type FormaDePago,
  type PaymentMethod,
  type Quote,
} from "./model";
import { Button, Dialog, Field, inputClass, money, plural, useDemo, useMoney } from "./ui";

type Props = { quote: Quote; onClose: () => void };

// ——— Registrar cobro ———

export function PaymentDialog({ quote, onClose }: Props) {
  const { state, dispatch, notify } = useDemo();
  const { money } = useMoney();
  const due = balance(state, quote);
  const [amount, setAmount] = useState(due.toFixed(2));
  const [form, setForm] = useState<FormaDePago>("Transferencia");
  const [reference, setReference] = useState("");

  const value = Number(amount.replace(/,/g, ""));
  const valid = Number.isFinite(value) && value > 0;
  const exceeds = valid && value > due + 0.005;
  const rest = Math.max(0, due - (valid ? value : 0));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!valid || exceeds) return;
    dispatch({ type: "cobrar", folio: quote.folio, amount: value, form, reference });
    notify(rest > 0.005 ? `Abono registrado. Faltan ${money(rest)}` : "Cobro completo registrado");
    onClose();
  }

  return (
    <Dialog
      title="Registrar cobro"
      description={`Cotización ${quote.folio}`}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="solid" type="submit" form="demo-cobro" disabled={!valid || exceeds}>
            Confirmar cobro
          </Button>
        </>
      }
    >
      <form id="demo-cobro" onSubmit={submit}>
        <dl className="space-y-1.5 border-y py-3 text-[13px] [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&_dd]:tabular-nums [&_dt]:text-muted-foreground">
          <div>
            <dt>Total de la cotización</dt>
            <dd>{money(total(state, quote))}</dd>
          </div>
          <div>
            <dt>Ya pagado</dt>
            <dd>{money(paid(quote))}</dd>
          </div>
          <div>
            <dt>Resta por cobrar</dt>
            <dd className="font-display text-[22px] leading-7 font-light tracking-[-0.02em]">{money(due)}</dd>
          </div>
        </dl>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Field label="Monto pagado">
            <input
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/[^\d.,]/g, ""))}
              aria-describedby="demo-cobro-saldo"
              aria-invalid={exceeds}
              className={`${inputClass} text-right tabular-nums`}
            />
          </Field>
          <Field label="Fecha de pago">
            <input value={TODAY} readOnly className={`${inputClass} tabular-nums`} />
          </Field>
          <Field label="Forma de pago">
            <select value={form} onChange={(event) => setForm(event.target.value as FormaDePago)} className={inputClass}>
              {formasDePago.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>
          <Field label="Referencia (opcional)">
            <input
              value={reference}
              maxLength={40}
              autoComplete="off"
              placeholder="Folio SPEI, no. de cheque…"
              onChange={(event) => setReference(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p id="demo-cobro-saldo" aria-live="polite" className={`text-xs ${exceeds ? "text-destructive" : "text-muted-foreground"}`}>
            {exceeds
              ? `El abono excede el saldo (${money(due)})`
              : `Saldo pendiente tras este cobro: ${money(rest)}`}
          </p>
          <Button size="sm" onClick={() => setAmount((Math.round(due * 50) / 100).toFixed(2))}>
            Abonar la mitad
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

// ——— Facturar (timbrar el CFDI) ———

const usages = [
  { value: "G01", label: "G01 Adquisición de mercancías" },
  { value: "G03", label: "G03 Gastos en general" },
] as const;

const cfdiForms: Record<FormaDePago, string> = {
  Transferencia: "03 Transferencia electrónica de fondos",
  Efectivo: "01 Efectivo",
  Cheque: "02 Cheque nominativo",
  Tarjeta: "04 Tarjeta de crédito",
  Otro: "99 Por definir",
};

export function InvoiceDialog({ quote, onClose }: Props) {
  const { state, dispatch, notify } = useDemo();
  const { money } = useMoney();
  const [step, setStep] = useState<1 | 2>(1);
  const [method, setMethod] = useState<PaymentMethod>("PUE");
  const [usage, setUsage] = useState<string>("G01");
  const [form, setForm] = useState<FormaDePago>("Transferencia");
  const client = clientOf(quote);

  function stamp() {
    dispatch({ type: "facturar", folio: quote.folio, method, usage });
    notify("Factura timbrada");
    onClose();
  }

  return (
    <Dialog
      title={`Facturar ${quote.folio}`}
      description={
        step === 1
          ? "Revisión previa: esto es lo que el SAT rechazaría."
          : "Esto es exactamente lo que se le va a declarar al SAT."
      }
      onClose={onClose}
      footer={
        step === 1 ? (
          <>
            <Button key="cancelar" onClick={onClose}>Cancelar</Button>
            <Button key="continuar" variant="solid" onClick={() => setStep(2)}>Continuar</Button>
          </>
        ) : (
          <>
            <Button key="atras" onClick={() => setStep(1)}>Atrás</Button>
            <Button key="timbrar" variant="solid" onClick={stamp}>Timbrar</Button>
          </>
        )
      }
    >
      {step === 1 ? (
        <div className="space-y-3 border-t pt-4">
          <Field label="Uso de CFDI">
            <select value={usage} onChange={(event) => setUsage(event.target.value)} className={inputClass}>
              {usages.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Método de pago">
            <select value={method} onChange={(event) => setMethod(event.target.value as PaymentMethod)} className={inputClass}>
              <option value="PUE">PUE: pago en una sola exhibición</option>
              <option value="PPD">PPD: pago en parcialidades o diferido</option>
            </select>
          </Field>
          <Field label="Forma de pago">
            {method === "PPD" ? (
              <input value="99 Por definir" readOnly className={inputClass} />
            ) : (
              <select value={form} onChange={(event) => setForm(event.target.value as FormaDePago)} className={inputClass}>
                {formasDePago.map((option) => (
                  <option key={option} value={option}>{cfdiForms[option]}</option>
                ))}
              </select>
            )}
          </Field>
          <p className="flex items-start gap-2 pt-1 text-xs text-muted-foreground">
            <Check className="mt-px size-3.5 shrink-0" aria-hidden />
            {method === "PPD"
              ? "Todo en orden. Cada pago que registre llevará su complemento."
              : "Todo en orden. Continúe para revisar el comprobante antes de timbrarlo."}
          </p>
        </div>
      ) : (
        <div className="space-y-4 border-t pt-4 text-[13px]">
          <div>
            <p className="mb-1.5 text-xs font-medium">Receptor, como irá al SAT</p>
            <dl className="space-y-1 border-y py-2.5 [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&_dd]:text-right [&_dt]:text-muted-foreground">
              <div><dt>Razón social</dt><dd>{client.company}</dd></div>
              <div><dt>RFC</dt><dd className="tabular-nums">{client.rfc}</dd></div>
              <div><dt>Uso y método</dt><dd>{usage}, {method}</dd></div>
            </dl>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium">Conceptos ({quote.lines.length})</p>
            <ul className="divide-y border-y">
              {quote.lines.map((line) => {
                const product = productOf(state, line.ref);
                return (
                  <li key={line.ref} className="flex items-baseline justify-between gap-4 py-2">
                    <span className="min-w-0 truncate">{line.qty} × {product.name}</span>
                    <span className="tabular-nums">{money(line.qty * product.price)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2.5 flex items-baseline justify-between">
              <span className="text-muted-foreground">Total con IVA</span>
              <span className="font-display text-[22px] leading-7 font-light tracking-[-0.02em] tabular-nums">
                {money(total(state, quote))}
              </span>
            </p>
          </div>
        </div>
      )}
    </Dialog>
  );
}

// ——— Entregar con lote ———

export function DeliveryDialog({ quote, onClose }: Props) {
  const { state, dispatch, notify } = useDemo();
  const [tracking, setTracking] = useState("");
  const [receivedBy, setReceivedBy] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    dispatch({ type: "entregar", folio: quote.folio, tracking: tracking.trim(), receivedBy: receivedBy.trim() });
    notify("Entrega registrada con sus lotes");
    onClose();
  }

  return (
    <Dialog
      title="Lotes entregados"
      description={`Con qué lote salió cada producto de la ${quote.folio} y, si aplica, su número de guía.`}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="solid" type="submit" form="demo-entrega">Marcar entregada</Button>
        </>
      }
    >
      <form id="demo-entrega" onSubmit={submit}>
        <ul className="divide-y border-y">
          {quote.lines.map((line) => {
            const product = productOf(state, line.ref);
            return (
              <li key={line.ref} className="py-2.5">
                <div className="flex items-baseline justify-between gap-3 text-[13px]">
                  <span className="min-w-0 truncate font-medium">{product.name}</span>
                  <span className="shrink-0 tabular-nums">{line.qty} pz</span>
                </div>
                {(line.lots.length ? line.lots : [{ id: "por surtir", qty: line.qty }]).map((lot) => {
                  const expiry = product.lots.find((l) => l.id === lot.id)?.expiry;
                  return (
                    <p key={lot.id} className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Check className="size-3 shrink-0" aria-hidden />
                      {lotLabel(lot.id)}
                      {line.lots.length > 1 ? `, ${lot.qty} pz` : ""}
                      {expiry ? `, caduca ${expiry}` : ""}
                    </p>
                  );
                })}
              </li>
            );
          })}
        </ul>
        <div className="mt-4 grid gap-3 @lg/demo:grid-cols-2">
          <Field label="Número de guía (opcional)">
            <input value={tracking} maxLength={30} autoComplete="off" onChange={(event) => setTracking(event.target.value)} className={inputClass} />
          </Field>
          <Field label="¿Quién recibió? (opcional)">
            <input value={receivedBy} maxLength={40} autoComplete="off" onChange={(event) => setReceivedBy(event.target.value)} className={inputClass} />
          </Field>
        </div>
      </form>
    </Dialog>
  );
}

// ——— Nueva cotización ———

export function NewQuoteDialog({ onClose }: { onClose: () => void }) {
  const { state, dispatch, notify, openQuote, setFilter } = useDemo();
  const [client, setClient] = useState(clients[1].id);
  const [lines, setLines] = useState([{ ref: "CN-0808", qty: 1 }]);
  const folio = upcomingFolio(state);

  const draft = { lines: lines.map((l) => ({ ...l, delivered: 0, lots: [] })) };
  const free = state.products.find((p) => !lines.some((l) => l.ref === p.ref));

  const edit = (index: number, change: Partial<{ ref: string; qty: number }>) =>
    setLines((current) => current.map((l, i) => (i === index ? { ...l, ...change } : l)));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    dispatch({ type: "crear", client, lines });
    notify(`Cotización ${folio} creada`);
    onClose();
    setFilter({ pending: null, search: "" });
    openQuote(folio);
  }

  return (
    <Dialog
      title="Nueva cotización"
      description={`Folio ${folio}`}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="solid" type="submit" form="demo-nueva">Crear cotización</Button>
        </>
      }
    >
      <form id="demo-nueva" onSubmit={submit}>
        <Field label="Cliente">
          <select value={client} onChange={(event) => setClient(event.target.value)} className={inputClass}>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </Field>
        <p className="mt-4 mb-1 text-xs font-medium">Productos</p>
        <ul className="divide-y border-y">
          {lines.map((line, index) => {
            const product = productOf(state, line.ref);
            return (
              <li key={line.ref} className="flex flex-wrap items-center gap-2 py-2.5">
                <select
                  aria-label={`Producto ${index + 1}`}
                  value={line.ref}
                  onChange={(event) => edit(index, { ref: event.target.value })}
                  className={`${inputClass} flex-1 basis-40`}
                >
                  {state.products
                    .filter((p) => p.ref === line.ref || !lines.some((l) => l.ref === p.ref))
                    .map((p) => (
                      <option key={p.ref} value={p.ref}>{p.name}</option>
                    ))}
                </select>
                <div className="flex items-center rounded-md border border-input">
                  <button type="button" aria-label="Quitar una pieza" disabled={line.qty <= 1} onClick={() => edit(index, { qty: line.qty - 1 })} className="grid size-8 place-items-center disabled:opacity-35">
                    <Minus className="size-3.5" aria-hidden />
                  </button>
                  <span className="w-6 text-center text-[13px] tabular-nums" aria-live="polite">{line.qty}</span>
                  <button type="button" aria-label="Agregar una pieza" disabled={line.qty >= 20} onClick={() => edit(index, { qty: line.qty + 1 })} className="grid size-8 place-items-center disabled:opacity-35">
                    <Plus className="size-3.5" aria-hidden />
                  </button>
                </div>
                <button
                  type="button"
                  aria-label={`Quitar ${product.name}`}
                  disabled={lines.length === 1}
                  onClick={() => setLines((current) => current.filter((_, i) => i !== index))}
                  className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted disabled:opacity-35"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </button>
                <p className="flex w-full justify-between text-xs text-muted-foreground tabular-nums">
                  <span>{money(product.price)} c/u, {plural(stockOf(product), "pieza", "piezas")} en existencia</span>
                  <span className="text-foreground">{money(product.price * line.qty)}</span>
                </p>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex items-start justify-between gap-4">
          <Button size="sm" disabled={!free} onClick={() => free && setLines((current) => [...current, { ref: free.ref, qty: 1 }])}>
            <Plus aria-hidden /> Agregar producto
          </Button>
          <dl className="w-44 space-y-1 text-[13px] [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&_dd]:tabular-nums [&_dt]:text-muted-foreground">
            <div><dt>Subtotal</dt><dd>{money(subtotal(state, draft))}</dd></div>
            <div><dt>IVA 16 %</dt><dd>{money(iva(state, draft))}</dd></div>
            <div><dt>Total</dt><dd className="font-display text-[20px] font-light">{money(total(state, draft))}</dd></div>
          </dl>
        </div>
      </form>
    </Dialog>
  );
}

// ——— Estados de cuenta ———

export function StatementsDialog({ onClose }: { onClose: () => void }) {
  const { state, notify } = useDemo();
  const { money } = useMoney();
  const debtors = clients
    .map((client) => ({
      client,
      due: state.quotes.filter((q) => q.client === client.id && q.status !== "borrador" && q.status !== "enviada").reduce((sum, q) => sum + balance(state, q), 0),
    }))
    .filter((row) => row.due > 0);
  const [chosen, setChosen] = useState<string[]>(debtors.map((row) => row.client.id));

  function send() {
    notify(`${plural(chosen.length, "estado de cuenta listo", "estados de cuenta listos")}. En este ejemplo no sale ningún correo`);
    onClose();
  }

  return (
    <Dialog
      title="Estados de cuenta"
      description="Un PDF por cliente, con sus facturas y lo que debe, al correo de cada uno."
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="solid" disabled={chosen.length === 0} onClick={send}>
            Enviar {chosen.length > 0 ? chosen.length : ""}
          </Button>
        </>
      }
    >
      <ul className="divide-y border-y">
        {debtors.map(({ client, due }) => (
          <li key={client.id}>
            <label className="flex cursor-pointer items-center gap-3 py-2.5 text-[13px]">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={chosen.includes(client.id)}
                onChange={(event) =>
                  setChosen((current) =>
                    event.target.checked ? [...current, client.id] : current.filter((id) => id !== client.id),
                  )
                }
              />
              <span className="min-w-0 flex-1 truncate">{client.name}</span>
              <span className="tabular-nums">{money(due)}</span>
            </label>
          </li>
        ))}
      </ul>
      {debtors.length === 0 ? <p className="py-6 text-center text-[13px] text-muted-foreground">Nadie debe nada.</p> : null}
    </Dialog>
  );
}
