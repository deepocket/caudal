"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  balance,
  clientOf,
  costOf,
  initialState,
  isPending,
  isSale,
  statusOf,
  stockOf,
  supplierInvoices,
  total,
  type Pending,
  type State,
} from "./model";
import { Button, Estado, Indicator, ScreenHeader, Tabs, plural, useDemo, useMoney } from "./ui";

// Lo de diciembre sale de los mismos registros del demo: cuadra con Cobranza y Compras.
const thisMonth = (date: string) => date.endsWith("/12/2026");
const sales = (state: State) =>
  state.quotes.filter((q) => isSale(q) && thisMonth(q.date)).reduce((sum, q) => sum + total(state, q), 0);
const income = (state: State) =>
  state.quotes.flatMap((q) => q.payments).filter((p) => thisMonth(p.date)).reduce((sum, p) => sum + p.amount, 0);
const purchases = supplierInvoices.filter((i) => thisMonth(i.date)).reduce((sum, i) => sum + i.mxn, 0);

export function DashboardScreen() {
  const { state, openQuote, openDialog } = useDemo();
  const { money, whole } = useMoney();
  const [panel, setPanel] = useState<Exclude<Pending, "aceptar">>("cobrar");

  const due = state.quotes.filter((q) => isPending(state, q, "cobrar"));
  const stockValue = state.products.reduce((sum, p) => sum + stockOf(p) * costOf(p), 0);
  const rows = state.quotes.filter((q) => isPending(state, q, panel));
  const verbs = { facturar: "Facturar", cobrar: "Cobrar", entregar: "Entregar" } as const;

  return (
    <div className="@container/pan h-full overflow-y-auto px-4 pt-5 pb-8 @3xl/demo:px-6">
      <ScreenHeader title="Diciembre 2026" />
      <div className="grid grid-cols-2 gap-x-5 gap-y-4 @2xl/pan:grid-cols-4">
        <Indicator title="Margen bruto" value="41.8 %" note="Del mes" />
        <Indicator title="Tasa de cierre" value="68 %" note="Cotizaciones aceptadas" />
        <Indicator title="Valor del inventario" value={whole(stockValue)} note={plural(state.products.reduce((n, p) => n + stockOf(p), 0), "pieza", "piezas")} />
        <Indicator
          title="Cuentas por cobrar"
          value={whole(due.reduce((sum, q) => sum + balance(state, q), 0))}
          note={plural(due.length, "cotización", "cotizaciones")}
        />
      </div>
      <div className="mt-7 grid gap-x-8 gap-y-7 @3xl/pan:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section aria-label="Ventas, ingresos y compras" className="min-w-0 border-t pt-3">
          <h4 className="mb-2 text-[13px] font-medium">Ventas, ingresos y compras</h4>
          <SalesChart december={{ ventas: sales(state), ingresos: income(state), compras: purchases }} />
        </section>
        <section aria-label="Pendientes" className="min-w-0 border-t pt-3">
          <h4 className="mb-1 text-[13px] font-medium">Pendientes</h4>
          <Tabs
            label="Tipo de pendiente"
            value={panel}
            onChange={setPanel}
            options={(["facturar", "cobrar", "entregar"] as const).map((key) => ({
              value: key,
              label: verbs[key],
              count: state.quotes.filter((q) => isPending(state, q, key)).length,
            }))}
          />
          <ul className="divide-y border-b">
            {rows.slice(0, 5).map((q) => {
              const status = statusOf(state, q);
              return (
                <li key={q.folio} className="flex items-center gap-3 py-2">
                  <button
                    type="button"
                    onClick={() => openQuote(q.folio)}
                    className="min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="block truncate text-[13px] font-medium">{clientOf(q).name}</span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                      {q.folio}
                      <Estado tone={status.tone}>{status.label}</Estado>
                    </span>
                  </button>
                  <span className="text-[13px] tabular-nums">{money(panel === "cobrar" ? balance(state, q) : total(state, q))}</span>
                  <Button size="sm" aria-label={`${verbs[panel]} ${q.folio}`} onClick={() => openDialog({ kind: panel, folio: q.folio })}>
                    {verbs[panel]}
                  </Button>
                </li>
              );
            })}
          </ul>
          {rows.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-muted-foreground">Nada por {panel}</p>
          ) : null}
        </section>
      </div>
    </div>
  );
}

// ——— Gráfica: el acumulado de cada mes, que vuelve a cero el día primero ———
// Una sola tinta, como en el CRM: Ventas sólida, Ingresos suave, Compras punteada.

const months = ["jul 26", "ago 26", "sep 26", "oct 26", "nov 26", "dic 26"] as const;
/** Qué parte del mes va acumulada en cada corte (cada tres días). */
const pace = [0, 0.06, 0.15, 0.21, 0.34, 0.42, 0.55, 0.68, 0.79, 0.9, 1];
const TODAY_CUT = 5;
const totals = {
  ventas: [88400, 104800, 96300, 118700, 131200],
  ingresos: [72200, 91500, 99900, 101300, 112600],
  compras: [46500, 42200, 58400, 59940, 55074],
};
const series = [
  { key: "ventas", name: "Ventas", stroke: "stroke-foreground", width: 2, dash: undefined },
  { key: "ingresos", name: "Ingresos", stroke: "stroke-foreground/45", width: 2, dash: undefined },
  { key: "compras", name: "Compras", stroke: "stroke-foreground", width: 1.5, dash: "2 4" },
] as const;
type Key = (typeof series)[number]["key"];
export type SeriesKey = Key;
const TOP = 150000;

/** El total de cada mes para la ficha del Dashboard: la misma información, sin el acumulado. */
export function monthlyTotals() {
  const state = initialState();
  const names = ["julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const december = { ventas: sales(state), ingresos: income(state), compras: purchases };
  return names.map((name, i) => {
    const partial = i === names.length - 1;
    const at = (key: Key) => (partial ? december[key] : totals[key][i]);
    return { name, partial, ventas: at("ventas"), ingresos: at("ingresos"), compras: at("compras") };
  });
}

function SalesChart({ december }: { december: Record<Key, number> }) {
  const { whole } = useMoney();
  const { silent } = useDemo();
  const [hover, setHover] = useState<{ month: number; cut: number } | null>(null);

  const cuts = (month: number) => (month === 5 ? TODAY_CUT : pace.length - 1);
  const valueAt = (key: Key, month: number, cut: number) => {
    const last = cuts(month);
    // Cada serie lleva su propio ritmo para que las líneas no se calquen.
    const shift = { ventas: 0, ingresos: 0.05, compras: -0.04 }[key] * Math.sin((cut / last) * Math.PI);
    const share = Math.max(0, pace[cut] / pace[last] - shift);
    return (month === 5 ? december[key] : totals[key][month]) * share;
  };
  const x = (month: number, cut: number) => ((month + cut / (pace.length - 1)) / months.length) * 600;
  const y = (value: number) => 180 - (value / TOP) * 176;

  const point = hover ?? { month: 5, cut: TODAY_CUT };
  const day = Math.max(1, point.cut * 3);

  return (
    <div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5">
            <svg aria-hidden width="16" height="4" className="shrink-0">
              <line x1="0" x2="16" y1="2" y2="2" className={s.stroke} strokeWidth={s.width} strokeDasharray={s.dash} />
            </svg>
            <span className="text-muted-foreground">{s.name}</span>
            <span className="font-medium tabular-nums">{whole(valueAt(s.key, point.month, point.cut))}</span>
          </li>
        ))}
      </ul>
      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
        Acumulado al {day} de {months[point.month]}
      </p>
      <div className="mt-2 flex">
        <div aria-hidden className="relative h-[180px] w-11 shrink-0 text-[11px] text-muted-foreground tabular-nums">
          {[150, 100, 50, 0].map((k) => (
            <span key={k} className="absolute left-0 -translate-y-1/2" style={{ top: y(k * 1000) }}>
              {silent ? "$•••" : k === 0 ? "$0" : `$${k}k`}
            </span>
          ))}
        </div>
        <svg
          viewBox="0 0 600 180"
          preserveAspectRatio="none"
          role="img"
          aria-label="Líneas de ventas, ingresos y compras acumuladas por mes, de julio a diciembre de 2026"
          className="h-[180px] min-w-0 flex-1 touch-pan-y overflow-visible"
          onPointerMove={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            const position = Math.min(0.9999, Math.max(0, (event.clientX - box.left) / box.width)) * months.length;
            const month = Math.floor(position);
            setHover({ month, cut: Math.min(cuts(month), Math.round((position - month) * (pace.length - 1))) });
          }}
          onPointerLeave={() => setHover(null)}
        >
          {[0, 50000, 100000, 150000].map((v) => (
            <line key={v} x1="0" x2="600" y1={y(v)} y2={y(v)} className="stroke-border" vectorEffect="non-scaling-stroke" />
          ))}
          {months.slice(1).map((label, i) => (
            <line key={label} x1={(i + 1) * 100} x2={(i + 1) * 100} y1={y(TOP)} y2="180" className="stroke-border" vectorEffect="non-scaling-stroke" />
          ))}
          {[...series].reverse().map((s) =>
            months.map((label, month) => (
              <polyline
                key={`${s.key}-${label}`}
                points={pace
                  .slice(0, cuts(month) + 1)
                  .map((_, cut) => `${x(month, cut).toFixed(1)},${y(valueAt(s.key, month, cut)).toFixed(1)}`)
                  .join(" ")}
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeWidth={s.width}
                strokeDasharray={s.dash}
                vectorEffect="non-scaling-stroke"
                className={s.stroke}
              />
            )),
          )}
          <rect width="600" height="180" fill="transparent" />
          {hover ? (
            <line
              x1={x(hover.month, hover.cut)}
              x2={x(hover.month, hover.cut)}
              y1={y(TOP)}
              y2="180"
              className="pointer-events-none stroke-foreground/50"
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
        </svg>
      </div>
      <div aria-hidden className="mt-1.5 ml-11 grid grid-cols-6 text-center text-[11px] text-muted-foreground">
        {months.map((label) => (
          <span key={label} className={cn(label === "dic 26" && "text-foreground")}>
            {label.slice(0, 3)}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Total por mes</caption>
        <thead>
          <tr><th>Mes</th>{series.map((s) => <th key={s.key}>{s.name}</th>)}</tr>
        </thead>
        <tbody>
          {months.map((label, month) => (
            <tr key={label}>
              <th>{label}</th>
              {series.map((s) => <td key={s.key}>{whole(valueAt(s.key, month, cuts(month)))}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
