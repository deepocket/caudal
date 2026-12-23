"use client";

import { ArrowLeft, Check, DollarSign, FileCheck2, Plus, Search, Send, Truck, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  balance,
  clientOf,
  isDelivered,
  isDone,
  isInvoiced,
  isPaid,
  isPending,
  isSale,
  iva,
  lotLabel,
  missingComplements,
  paid,
  productOf,
  statusOf,
  subtotal,
  total,
  type Pending,
  type Quote,
} from "./model";
import { Button, Empty, Estado, ScreenHeader, Table, inputClass, plural, useDemo, useMoney } from "./ui";

const triage: { key: Pending; label: string }[] = [
  { key: "aceptar", label: "Por aceptar" },
  { key: "cobrar", label: "Por cobrar" },
  { key: "facturar", label: "Por facturar" },
  { key: "entregar", label: "Por entregar" },
];

/** Lo único sólido de cada cotización: lo que sigue. */
function nextAction(state: ReturnType<typeof useDemo>["state"], q: Quote) {
  if (q.status === "borrador") return "enviar" as const;
  if (q.status === "enviada") return "aceptar" as const;
  if (!isDelivered(q)) return "entregar" as const;
  if (!isInvoiced(q)) return "facturar" as const;
  if (!isPaid(state, q)) return "cobrar" as const;
  return null;
}

export function QuotesScreen() {
  const { state, filter, setFilter, selected, openQuote, openDialog } = useDemo();
  const { money } = useMoney();
  const text = filter.search.trim().toLowerCase();

  const rows = state.quotes.filter((q) => {
    if (filter.pending && !isPending(state, q, filter.pending)) return false;
    if (!text) return true;
    const client = clientOf(q);
    return [q.folio, client.name, client.company, q.invoice?.serie ?? ""].some((v) => v.toLowerCase().includes(text));
  });
  const quote = state.quotes.find((q) => q.folio === selected);

  return (
    <div className="@container/cot flex h-full min-h-0">
      <div
        className={cn(
          "@container/lista min-w-0 flex-1 overflow-y-auto px-4 pt-5 pb-8 @3xl/demo:px-6",
          quote && "hidden @2xl/cot:block",
        )}
      >
        <ScreenHeader
          title="Cotizaciones"
          action={
            <Button variant={quote ? "outline" : "solid"} onClick={() => openDialog({ kind: "nueva" })}>
              <Plus aria-hidden /> Nueva cotización
            </Button>
          }
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 @lg/lista:grid-cols-4">
          {triage.map(({ key, label }) => {
            const active = filter.pending === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter({ ...filter, pending: active ? null : key })}
                className={cn(
                  "flex items-baseline justify-between border-t px-1 py-1 text-left transition-colors outline-none hover:bg-muted focus-visible:bg-muted",
                  active && "border-foreground bg-muted",
                )}
              >
                <span className={cn("text-[13px]", active ? "font-medium" : "text-muted-foreground")}>{label}</span>
                <span className="font-display text-[22px] font-light tabular-nums">
                  {state.quotes.filter((q) => isPending(state, q, key)).length}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 mb-3 flex items-center gap-4">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" aria-hidden />
            <input
              type="search"
              aria-label="Buscar cotización"
              placeholder="Buscar por cliente o folio"
              value={filter.search}
              onChange={(event) => setFilter({ ...filter, search: event.target.value })}
              className={`${inputClass} pl-8`}
            />
          </div>
          <span className="hidden text-xs text-muted-foreground tabular-nums @lg/lista:block">
            {plural(rows.length, "cotización", "cotizaciones")}
          </span>
        </div>
        {rows.length === 0 ? (
          <Empty>No hay cotizaciones con ese filtro.</Empty>
        ) : (
          <Table
            label="Cotizaciones"
            head={
              <>
                <th className="pl-2">Folio</th>
                <th>Cliente</th>
                <th className="hidden @sm/lista:table-cell">Estado</th>
                <th className="!text-right">Total</th>
                <th className="hidden @2xl/lista:table-cell">Fecha</th>
                <th className="hidden !text-right @2xl/lista:table-cell">Acciones</th>
              </>
            }
          >
            {rows.map((q) => {
              const client = clientOf(q);
              const status = statusOf(state, q);
              const active = q.folio === selected;
              return (
                <tr
                  key={q.folio}
                  onClick={() => openQuote(q.folio)}
                  className={cn(
                    "cursor-pointer transition-colors hover:bg-muted",
                    active && "bg-muted shadow-[inset_2px_0_0_var(--foreground)]",
                  )}
                >
                  <td className="pl-2 whitespace-nowrap">
                    <button
                      type="button"
                      aria-current={active || undefined}
                      onClick={(event) => {
                        event.stopPropagation();
                        openQuote(q.folio);
                      }}
                      className="rounded-sm font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {q.folio}
                    </button>
                    {q.invoice ? <span className="block text-xs text-muted-foreground tabular-nums">{q.invoice.serie}</span> : null}
                  </td>
                  <td className="w-full max-w-0">
                    <span className="block truncate font-medium">{client.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{client.company}</span>
                    <span className="mt-0.5 block @sm/lista:hidden">
                      <Estado tone={status.tone}>{status.label}</Estado>
                    </span>
                  </td>
                  <td className="hidden @sm/lista:table-cell">
                    <Estado tone={status.tone}>{status.label}</Estado>
                  </td>
                  <td className="text-right font-medium whitespace-nowrap tabular-nums">{money(total(state, q))}</td>
                  <td className="hidden text-muted-foreground tabular-nums @2xl/lista:table-cell">{q.date}</td>
                  <td className="hidden !py-1.5 text-right @2xl/lista:table-cell">
                    <RowAction quote={q} />
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </div>
      {quote ? <QuoteDetail key={quote.folio} quote={quote} /> : null}
    </div>
  );
}

function RowAction({ quote }: { quote: Quote }) {
  const { state, openDialog, accept, dispatch, notify } = useDemo();
  const action = nextAction(state, quote);
  if (!action) return null;
  const run = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (action === "aceptar") accept(quote.folio);
    else if (action === "enviar") {
      dispatch({ type: "enviar", folio: quote.folio });
      notify(`${quote.folio} enviada`);
    } else openDialog({ kind: action, folio: quote.folio });
  };
  const labels = { enviar: "Enviar", aceptar: "Aceptar", entregar: "Entregar", facturar: "Facturar", cobrar: "Cobrar" };
  return (
    <Button size="sm" onClick={run} aria-label={`${labels[action]} ${quote.folio}`}>
      {labels[action]}
    </Button>
  );
}

function QuoteDetail({ quote }: { quote: Quote }) {
  const { state, closeQuote, openDialog, accept, dispatch, notify } = useDemo();
  const { money } = useMoney();
  const client = clientOf(quote);
  const status = statusOf(state, quote);
  const next = nextAction(state, quote);
  const due = balance(state, quote);
  const sale = isSale(quote);
  const complements = missingComplements(quote);
  // Un solo botón sólido: lo que sigue. Un complemento por timbrar va primero.
  const solid = (key: string) => (next === key && complements === 0 ? "solid" : "outline") as "solid" | "outline";

  return (
    <section
      aria-label={`Cotización ${quote.folio}`}
      className="flex w-full min-w-0 animate-in flex-col bg-background duration-200 ease-salida fade-in slide-in-from-right-2 @2xl/cot:w-[54%] @2xl/cot:shrink-0 @2xl/cot:border-l"
    >
      <div className="border-b px-4 pt-3 pb-3 @3xl/demo:px-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeQuote}
            className="-ml-1 inline-flex h-8 items-center gap-1.5 rounded-md px-1 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring @2xl/cot:hidden"
          >
            <ArrowLeft className="size-3.5" aria-hidden /> Cotizaciones
          </button>
          <button
            type="button"
            onClick={closeQuote}
            aria-label="Cerrar detalle"
            className="order-last hidden size-8 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring @2xl/cot:grid"
          >
            <X className="size-4" aria-hidden />
          </button>
          <p className="flex min-w-0 items-baseline gap-3 @max-2xl/cot:hidden">
            <span className="font-display text-[24px] leading-8 font-light tracking-[-0.02em]">{quote.folio}</span>
            <Estado tone={status.tone}>{status.label}</Estado>
          </p>
        </div>
        <p className="flex items-baseline gap-3 @2xl/cot:hidden">
          <span className="font-display text-[24px] leading-8 font-light tracking-[-0.02em]">{quote.folio}</span>
          <Estado tone={status.tone}>{status.label}</Estado>
        </p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          {client.name}, {quote.date}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {quote.status === "borrador" ? (
            <Button
              variant="solid"
              onClick={() => {
                dispatch({ type: "enviar", folio: quote.folio });
                notify(`${quote.folio} enviada`);
              }}
            >
              <Send aria-hidden /> Marcar enviada
            </Button>
          ) : null}
          {quote.status === "enviada" ? (
            <Button variant="solid" onClick={() => accept(quote.folio)}>
              <Check aria-hidden /> Marcar aceptada
            </Button>
          ) : null}
          {sale && !isDelivered(quote) ? (
            <Button variant={solid("entregar")} onClick={() => openDialog({ kind: "entregar", folio: quote.folio })}>
              <Truck aria-hidden /> Entregar
            </Button>
          ) : null}
          {sale && !isInvoiced(quote) ? (
            <Button variant={solid("facturar")} onClick={() => openDialog({ kind: "facturar", folio: quote.folio })}>
              <FileCheck2 aria-hidden /> Facturar
            </Button>
          ) : null}
          {sale && due > 0 ? (
            <Button variant={solid("cobrar")} onClick={() => openDialog({ kind: "cobrar", folio: quote.folio })}>
              <DollarSign aria-hidden /> Registrar cobro
            </Button>
          ) : null}
          {complements > 0 ? (
            <Button
              variant="solid"
              onClick={() => {
                dispatch({ type: "complementos", folio: quote.folio });
                notify(complements === 1 ? "Complemento de pago timbrado" : "Complementos de pago timbrados");
              }}
            >
              <FileCheck2 aria-hidden /> Timbrar complemento
            </Button>
          ) : null}
          {isDone(state, quote) && complements === 0 ? (
            <p className="flex h-9 items-center text-[13px] text-muted-foreground">Entregada, facturada y cobrada.</p>
          ) : null}
        </div>
      </div>

      <div className="@container/det min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-8 @3xl/demo:px-5">
        {sale && due > 0 && paid(quote) > 0 ? (
          <p className="mb-3 text-xs text-destructive">
            Saldo pendiente: {money(due)} (pagado: {money(paid(quote))})
          </p>
        ) : null}
        {sale && due > 0 && paid(quote) === 0 && isInvoiced(quote) ? (
          <p className="mb-3 text-xs text-warning">Facturada pero no cobrada</p>
        ) : null}
        {sale && due > 0 && paid(quote) === 0 && !isInvoiced(quote) && isDelivered(quote) ? (
          <p className="mb-3 text-xs text-warning">Entregada pero no cobrada</p>
        ) : null}

        <Table
          label="Productos"
          head={
            <>
              <th>Descripción</th>
              <th className="!text-right">Cant.</th>
              <th className="hidden !text-right @md/det:table-cell">P. unit.</th>
              <th className="!text-right">Importe</th>
            </>
          }
        >
          {quote.lines.map((l) => {
            const product = productOf(state, l.ref);
            return (
              <tr key={l.ref}>
                <td className="w-full">
                  <span className="block font-medium">{product.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {product.ref}, {product.condition.toLowerCase()}
                  </span>
                  {l.lots.map((lot) => (
                    <span key={lot.id} className="flex items-center gap-1 text-xs font-medium">
                      {l.delivered >= l.qty ? <Check className="size-3 shrink-0" aria-hidden /> : null}
                      {lotLabel(lot.id)}
                      {l.lots.length > 1 ? `, ${lot.qty} pz` : ""}
                      {l.delivered >= l.qty ? " entregado" : ""}
                    </span>
                  ))}
                </td>
                <td className="text-right whitespace-nowrap tabular-nums">
                  {l.qty}
                  {sale && l.delivered > 0 && l.delivered < l.qty ? (
                    <span className="block text-xs text-warning">{l.delivered} entregadas</span>
                  ) : null}
                </td>
                <td className="hidden text-right whitespace-nowrap tabular-nums @md/det:table-cell">{money(product.price)}</td>
                <td className="text-right whitespace-nowrap tabular-nums">{money(l.qty * product.price)}</td>
              </tr>
            );
          })}
        </Table>

        <dl className="mt-3 ml-auto w-60 max-w-full space-y-1 text-[13px] [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&_dd]:tabular-nums [&_dt]:text-muted-foreground">
          <div><dt>Subtotal</dt><dd>{money(subtotal(state, quote))}</dd></div>
          <div><dt>IVA 16 %</dt><dd>{money(iva(state, quote))}</dd></div>
          <div className="border-t pt-1.5">
            <dt>Total</dt>
            <dd className="font-display text-[24px] leading-8 font-light tracking-[-0.02em]">{money(total(state, quote))}</dd>
          </div>
        </dl>

        {quote.payments.length > 0 || quote.invoice || quote.shipment ? (
          <dl className="mt-5 divide-y border-y text-[13px] [&>div]:grid [&>div]:grid-cols-[5.5rem_minmax(0,1fr)] [&>div]:gap-3 [&>div]:py-2.5 [&_dt]:text-muted-foreground">
            {quote.payments.length > 0 ? (
              <div>
                <dt>Cobros</dt>
                <dd className="space-y-1.5">
                  {quote.payments.map((p, index) => (
                    <p key={index} className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0">
                        {p.date}, {p.form.toLowerCase()}
                        {p.reference ? <span className="block truncate text-xs text-muted-foreground">{p.reference}</span> : null}
                      </span>
                      <span className="tabular-nums">{money(p.amount)}</span>
                    </p>
                  ))}
                </dd>
              </div>
            ) : null}
            {quote.invoice ? (
              <div>
                <dt>Factura</dt>
                <dd>
                  {quote.invoice.serie}, {quote.invoice.date}
                  <span className="block text-xs text-muted-foreground">
                    {quote.invoice.method === "PPD"
                      ? `PPD: cada pago lleva su complemento${complements ? `. ${plural(complements, "falta", "faltan")} por timbrar` : ""}`
                      : "PUE: un solo pago"}
                  </span>
                </dd>
              </div>
            ) : null}
            {quote.shipment ? (
              <div>
                <dt>Entrega</dt>
                <dd>
                  {quote.shipment.carrier}, {quote.shipment.date}
                  <span className="block text-xs text-muted-foreground">
                    {[
                      quote.shipment.tracking && `Guía ${quote.shipment.tracking}`,
                      quote.shipment.receivedBy && `Recibió ${quote.shipment.receivedBy}`,
                    ]
                      .filter(Boolean)
                      .join(". ") || "Sin guía"}
                  </span>
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>
    </section>
  );
}
