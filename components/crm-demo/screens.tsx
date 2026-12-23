"use client";

import { useState } from "react";
import { AlarmClock, CalendarCheck, HandCoins, PackageCheck, ReceiptText, Search, Truck, Boxes, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  balance,
  clientOf,
  clients,
  costOf,
  isDelivered,
  isPaid,
  isPending,
  isSale,
  lotLabel,
  paid,
  productOf,
  statusOf,
  stockOf,
  supplierInvoices,
  total,
} from "./model";
import { Button, Empty, Estado, Indicator, ScreenHeader, Table, Tabs, inputClass, plural, useDemo, useMoney } from "./ui";

function Page({ children }: { children: React.ReactNode }) {
  return <div className="@container/pan h-full overflow-y-auto px-4 pt-5 pb-8 @3xl/demo:px-6">{children}</div>;
}

const rowClass = "cursor-pointer transition-colors hover:bg-muted";
const linkClass = "rounded-sm text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring";

// ——— Clientes ———

/** Lo que cada cliente ya traía antes de las cotizaciones del demo. */
const history: Record<string, { quotes: number; accepted: number; sold: number; last: string }> = {
  villasenor: { quotes: 4, accepted: 3, sold: 48210, last: "Ayer" },
  parque: { quotes: 9, accepted: 6, sold: 96430, last: "Hoy" },
  trevino: { quotes: 6, accepted: 5, sold: 71880, last: "Hace 4 días" },
  "san-rafael": { quotes: 14, accepted: 11, sold: 312540, last: "Hace 13 días" },
  norte: { quotes: 7, accepted: 4, sold: 58900, last: "Hace 39 días" },
  dmc: { quotes: 11, accepted: 8, sold: 184300, last: "Hace 14 días" },
};

export function ClientsScreen() {
  const { state, go, setFilter, closeQuote } = useDemo();
  const { money } = useMoney();
  return (
    <Page>
      <ScreenHeader title="Clientes" description="Toque un cliente para ver sus cotizaciones" />
      <Table
        label="Clientes"
        head={
          <>
            <th>Cliente</th>
            <th className="hidden @2xl/pan:table-cell">Ciudad</th>
            <th className="hidden !text-right @lg/pan:table-cell">Cotiz.</th>
            <th className="hidden !text-right @lg/pan:table-cell">Vendido</th>
            <th className="!text-right">Pendiente</th>
            <th className="hidden @3xl/pan:table-cell">Actividad</th>
          </>
        }
      >
        {clients.map((client) => {
          const quotes = state.quotes.filter((q) => q.client === client.id);
          const accepted = quotes.filter(isSale);
          const base = history[client.id];
          const due = accepted.reduce((sum, q) => sum + balance(state, q), 0);
          const open = () => {
            closeQuote();
            setFilter({ pending: null, search: client.name });
            go("cotizaciones");
          };
          return (
            <tr key={client.id} onClick={open} className={rowClass}>
              <td>
                <button type="button" className={linkClass}>{client.name}</button>
                <span className="block text-xs text-muted-foreground">{client.company}</span>
              </td>
              <td className="hidden text-muted-foreground @2xl/pan:table-cell">{client.city}</td>
              <td className="hidden text-right whitespace-nowrap tabular-nums @lg/pan:table-cell">
                {base.accepted + accepted.length}
                <span className="text-xs text-muted-foreground"> de {base.quotes + quotes.length}</span>
              </td>
              <td className="hidden text-right tabular-nums @lg/pan:table-cell">
                {money(base.sold + accepted.reduce((sum, q) => sum + total(state, q), 0))}
              </td>
              <td className="text-right tabular-nums">
                {due > 0 ? money(due) : <span className="text-muted-foreground">Al corriente</span>}
              </td>
              <td className={cn("hidden text-xs whitespace-nowrap @3xl/pan:table-cell", base.last === "Hace 39 días" ? "text-warning" : "text-muted-foreground")}>
                {base.last}
              </td>
            </tr>
          );
        })}
      </Table>
    </Page>
  );
}

// ——— Facturación ———

export function InvoicesScreen() {
  const { state, openQuote } = useDemo();
  const { money } = useMoney();
  const [view, setView] = useState<"todas" | "por-cobrar" | "ppd">("todas");
  const all = state.quotes.filter((q) => q.invoice).sort((a, b) => b.invoice!.serie.localeCompare(a.invoice!.serie));
  const rows = all.filter((q) =>
    view === "por-cobrar" ? balance(state, q) > 0 : view === "ppd" ? q.invoice!.method === "PPD" : true,
  );
  return (
    <Page>
      <ScreenHeader title="Facturación" description="Facturas, complementos de pago y notas de crédito emitidos desde el CRM" />
      <Tabs
        label="Qué facturas ver"
        value={view}
        onChange={setView}
        className="mb-4"
        options={[
          { value: "todas", label: "Todas", count: all.length },
          { value: "por-cobrar", label: "Por cobrar", count: all.filter((q) => balance(state, q) > 0).length },
          { value: "ppd", label: "PPD", count: all.filter((q) => q.invoice!.method === "PPD").length },
        ]}
      />
      <Table
        label="Facturas"
        head={
          <>
            <th>Folio</th>
            <th>Cliente</th>
            <th className="hidden @3xl/pan:table-cell">Fecha</th>
            <th className="hidden !text-right @2xl/pan:table-cell">Total</th>
            <th className="hidden !text-right @2xl/pan:table-cell">Cobrado</th>
            <th className="!text-right">Saldo</th>
            <th className="hidden @lg/pan:table-cell">Cobranza</th>
            <th className="hidden @lg/pan:table-cell">Método</th>
          </>
        }
      >
        {rows.map((q) => {
          const due = balance(state, q);
          return (
            <tr key={q.folio} onClick={() => openQuote(q.folio)} className={rowClass}>
              <td className="whitespace-nowrap">
                <button type="button" className={`${linkClass} tabular-nums`}>{q.invoice!.serie}</button>
                <span className="block text-xs text-muted-foreground tabular-nums">{q.folio}</span>
              </td>
              <td className="w-full max-w-0 truncate">{clientOf(q).company}</td>
              <td className="hidden text-muted-foreground tabular-nums @3xl/pan:table-cell">{q.invoice!.date}</td>
              <td className="hidden text-right tabular-nums @2xl/pan:table-cell">{money(total(state, q))}</td>
              <td className="hidden text-right tabular-nums @2xl/pan:table-cell">{money(paid(q))}</td>
              <td className={cn("text-right tabular-nums", due > 0 ? "font-medium" : "text-muted-foreground")}>{money(due)}</td>
              <td className="hidden @lg/pan:table-cell">
                {isPaid(state, q) ? (
                  <Estado tone="estado-completo">Pagada</Estado>
                ) : paid(q) > 0 ? (
                  <Estado tone="estado-curso">Abono parcial</Estado>
                ) : (
                  <Estado tone="estado-inicial">Sin cobrar</Estado>
                )}
              </td>
              <td className="hidden text-muted-foreground @lg/pan:table-cell">{q.invoice!.method}</td>
            </tr>
          );
        })}
      </Table>
    </Page>
  );
}

// ——— Cobranza ———

type AgeView = "todas" | "30" | "60" | "sin-factura" | "ppd";

export function CollectionsScreen() {
  const { state, openQuote, openDialog } = useDemo();
  const { money, whole } = useMoney();
  const [tab, setTab] = useState<"por-cobrar" | "abonos">("por-cobrar");
  const [view, setView] = useState<AgeView>("todas");

  const owed = state.quotes.filter((q) => isPending(state, q, "cobrar"));
  const sumDue = (list: typeof owed) => list.reduce((sum, q) => sum + balance(state, q), 0);
  const overdue = owed.filter((q) => (q.invoice?.age ?? 0) > 30);
  const payments = state.quotes
    .flatMap((q) => q.payments.map((p, i) => ({ ...p, quote: q, key: `${q.folio}-${i}` })))
    .sort((a, b) => b.date.split("/").reverse().join("").localeCompare(a.date.split("/").reverse().join("")));
  const month = payments.filter((p) => p.date.endsWith("/12/2026"));
  const totalDue = sumDue(owed);

  const rows = owed.filter((q) => {
    if (view === "30") return (q.invoice?.age ?? 0) > 30;
    if (view === "60") return (q.invoice?.age ?? 0) > 60;
    if (view === "sin-factura") return !q.invoice;
    if (view === "ppd") return q.invoice?.method === "PPD";
    return true;
  });

  return (
    <Page>
      <ScreenHeader
        title="Cobranza"
        description="Quién debe, cuánto y desde cuándo"
        action={
          <Button variant="solid" onClick={() => openDialog({ kind: "estados" })}>
            <FileText aria-hidden /> Estados de cuenta
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-x-5 gap-y-4 @2xl/pan:grid-cols-4">
        <Indicator
          title="Por cobrar"
          icon={HandCoins}
          value={whole(totalDue)}
          note={`${plural(owed.length, "cotización", "cotizaciones")}, ${plural(new Set(owed.map((q) => q.client)).size, "cliente", "clientes")}`}
        />
        <Indicator
          title="Vencido +30 días"
          icon={AlarmClock}
          alert={overdue.length > 0}
          value={whole(sumDue(overdue))}
          share={totalDue > 0 ? sumDue(overdue) / totalDue : 0}
          note={overdue.length > 0 ? `${Math.round((sumDue(overdue) / totalDue) * 100)} % de la cartera` : "Sin cartera vencida"}
        />
        <Indicator title="Cobrado este mes" icon={CalendarCheck} value={whole(month.reduce((sum, p) => sum + p.amount, 0))} note="Suma de los abonos del mes" />
        <Indicator title="Abonos este mes" icon={ReceiptText} value={String(month.length)} note="Ninguno anulado" />
      </div>
      <Tabs
        label="Qué ver"
        className="mt-6"
        value={tab}
        onChange={setTab}
        options={[
          { value: "por-cobrar", label: "Por cobrar", count: owed.length },
          { value: "abonos", label: "Abonos", count: payments.length },
        ]}
      />
      {tab === "por-cobrar" ? (
        <>
          <Tabs
            small
            label="Antigüedad y método"
            className="my-2"
            value={view}
            onChange={setView}
            options={[
              { value: "todas", label: "Todas" },
              { value: "30", label: "Vencidas +30" },
              { value: "60", label: "+60" },
              { value: "sin-factura", label: "Sin factura" },
              { value: "ppd", label: "PPD" },
            ]}
          />
          {rows.length === 0 ? (
            <Empty>No hay saldos por cobrar.</Empty>
          ) : (
            <Table
              label="Por cobrar"
              head={
                <>
                  <th>Folio</th>
                  <th>Cliente</th>
                  <th className="hidden @2xl/pan:table-cell">Factura</th>
                  <th className="hidden @lg/pan:table-cell">Antigüedad</th>
                  <th className="hidden !text-right @3xl/pan:table-cell">Total</th>
                  <th className="hidden !text-right @3xl/pan:table-cell">Cobrado</th>
                  <th className="!text-right">Saldo</th>
                  <th className="hidden @lg/pan:table-cell"><span className="sr-only">Acción</span></th>
                </>
              }
            >
              {rows.map((q) => {
                const age = q.invoice?.age;
                return (
                  <tr key={q.folio} onClick={() => openQuote(q.folio)} className={rowClass}>
                    <td className="whitespace-nowrap">
                      <button type="button" className={`${linkClass} tabular-nums`}>{q.folio}</button>
                    </td>
                    <td className="w-full max-w-0 truncate">{clientOf(q).name}</td>
                    <td className="hidden text-muted-foreground tabular-nums whitespace-nowrap @2xl/pan:table-cell">
                      {q.invoice ? `${q.invoice.serie}, ${q.invoice.method}` : "Sin factura"}
                    </td>
                    <td className={cn("hidden whitespace-nowrap tabular-nums @lg/pan:table-cell", age === undefined ? "text-muted-foreground" : age > 60 ? "text-destructive" : age > 30 ? "text-warning" : "")}>
                      {age === undefined ? "Sin fecha" : age === 0 ? "Hoy" : `${age} días`}
                    </td>
                    <td className="hidden text-right tabular-nums @3xl/pan:table-cell">{money(total(state, q))}</td>
                    <td className="hidden text-right tabular-nums @3xl/pan:table-cell">{money(paid(q))}</td>
                    <td className="text-right font-medium tabular-nums">{money(balance(state, q))}</td>
                    <td className="hidden !py-1.5 text-right @lg/pan:table-cell">
                      <Button
                        size="sm"
                        aria-label={`Cobrar ${q.folio}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          openDialog({ kind: "cobrar", folio: q.folio });
                        }}
                      >
                        Cobrar
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </Table>
          )}
        </>
      ) : (
        <div className="mt-4">
          <Table
            label="Abonos"
            head={
              <>
                <th>Fecha</th>
                <th>Cliente</th>
                <th className="hidden @lg/pan:table-cell">Forma de pago</th>
                <th className="hidden @2xl/pan:table-cell">Referencia</th>
                <th className="!text-right">Monto</th>
              </>
            }
          >
            {payments.map((p) => (
              <tr key={p.key} onClick={() => openQuote(p.quote.folio)} className={rowClass}>
                <td className="text-muted-foreground whitespace-nowrap tabular-nums">{p.date}</td>
                <td className="w-full max-w-0">
                  <button type="button" className={`${linkClass} block max-w-full truncate`}>{clientOf(p.quote).name}</button>
                  <span className="block text-xs text-muted-foreground tabular-nums">{p.quote.folio}</span>
                </td>
                <td className="hidden whitespace-nowrap @lg/pan:table-cell">{p.form}</td>
                <td className="hidden whitespace-nowrap text-muted-foreground @2xl/pan:table-cell">{p.reference || "Sin referencia"}</td>
                <td className="text-right font-medium tabular-nums">{money(p.amount)}</td>
              </tr>
            ))}
          </Table>
        </div>
      )}
    </Page>
  );
}

// ——— Compras ———

export function PurchasesScreen() {
  const { state, dispatch, notify } = useDemo();
  const { money } = useMoney();
  const [tab, setTab] = useState<"facturas" | "en_camino">("en_camino");
  return (
    <Page>
      <ScreenHeader title="Compras" description="Facturas de proveedores y pedidos en camino" />
      <Tabs
        label="Qué compras ver"
        className="mb-4"
        value={tab}
        onChange={setTab}
        options={[
          { value: "facturas", label: "Facturas", count: supplierInvoices.length },
          { value: "en_camino", label: "En camino", count: state.orders.filter((o) => !o.received).length },
        ]}
      />
      {tab === "facturas" ? (
        <Table
          label="Facturas de proveedores"
          head={
            <>
              <th>Factura</th>
              <th>Proveedor</th>
              <th className="hidden @lg/pan:table-cell">Fecha</th>
              <th className="!text-right">Total</th>
              <th className="hidden !text-right @lg/pan:table-cell">Total en pesos</th>
            </>
          }
        >
          {supplierInvoices.map((invoice) => (
            <tr key={invoice.number}>
              <td className="font-medium whitespace-nowrap tabular-nums">{invoice.number}</td>
              <td className="w-full max-w-0 truncate">{invoice.supplier}</td>
              <td className="hidden text-muted-foreground tabular-nums @lg/pan:table-cell">{invoice.date}</td>
              <td className="text-right whitespace-nowrap tabular-nums">
                {money(invoice.total)} <span className="text-xs text-muted-foreground">{invoice.currency}</span>
              </td>
              <td className="hidden text-right font-medium tabular-nums @lg/pan:table-cell">{money(invoice.mxn)}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <Table
          label="Pedidos en camino"
          head={
            <>
              <th>Proveedor</th>
              <th className="hidden @lg/pan:table-cell">Qué viene</th>
              <th className="hidden @2xl/pan:table-cell">Guía</th>
              <th className="hidden @3xl/pan:table-cell">Se pidió</th>
              <th>Llega</th>
              <th>Estado</th>
            </>
          }
        >
          {[...state.orders].sort((a, b) => Number(a.received) - Number(b.received)).map((order) => (
            <tr key={order.id}>
              <td className="font-medium">
                {order.supplier}
                <span className="block text-xs font-normal text-muted-foreground">{order.country}</span>
                <span className="block text-xs font-normal text-muted-foreground @lg/pan:hidden">{order.what}</span>
              </td>
              <td className="hidden @lg/pan:table-cell">{order.what}</td>
              <td className="hidden tabular-nums @2xl/pan:table-cell">
                {order.tracking || <span className="text-muted-foreground">Sin guía</span>}
                {order.carrier ? <span className="block text-xs text-muted-foreground">{order.carrier}</span> : null}
              </td>
              <td className="hidden text-muted-foreground tabular-nums @3xl/pan:table-cell">{order.ordered}</td>
              <td className="whitespace-nowrap tabular-nums">{order.arrives}</td>
              <td className="!py-1.5">
                {order.received ? (
                  <span className="inline-flex h-8 items-center"><Estado tone="estado-firme">Recibido</Estado></span>
                ) : (
                  <Button
                    size="sm"
                    aria-label={`Marcar recibido el pedido de ${order.supplier}`}
                    onClick={() => {
                      dispatch({ type: "recibir", order: order.id });
                      notify("Pedido recibido");
                    }}
                  >
                    Marcar recibido
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}
    </Page>
  );
}

// ——— Inventario ———

export function InventoryScreen() {
  const { state } = useDemo();
  const { money, whole } = useMoney();
  const [tab, setTab] = useState<"existencia" | "lotes">("existencia");
  const [search, setSearch] = useState("");
  const text = search.trim().toLowerCase();
  const products = state.products.filter((p) => `${p.ref} ${p.name}`.toLowerCase().includes(text));
  const units = products.reduce((sum, p) => sum + stockOf(p), 0);
  const order = (expiry: string) => (expiry ? expiry.split("/").reverse().join("") : "99999999");
  const lots = products
    .flatMap((p) => p.lots.filter((lot) => lot.stock > 0).map((lot) => ({ ...lot, product: p })))
    .sort((a, b) => order(a.expiry).localeCompare(order(b.expiry)));

  return (
    <Page>
      <ScreenHeader title="Inventario" description="Existencias y catálogo de productos" />
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" aria-hidden />
        <input
          type="search"
          aria-label="Buscar en el inventario"
          placeholder="Buscar producto o referencia"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className={`${inputClass} pl-8`}
        />
      </div>
      <Tabs
        label="Qué ver"
        value={tab}
        onChange={setTab}
        options={[
          { value: "existencia", label: "En existencia", count: products.filter((p) => stockOf(p) > 0).length },
          { value: "lotes", label: "Lotes", count: lots.length },
        ]}
      />
      <p className="my-3 text-xs text-muted-foreground tabular-nums">
        {plural(products.length, "referencia", "referencias")}, {plural(units, "unidad", "unidades")},{" "}
        {whole(products.reduce((sum, p) => sum + stockOf(p) * costOf(p), 0))}
      </p>
      {products.length === 0 ? (
        <Empty>Ningún producto coincide con la búsqueda.</Empty>
      ) : tab === "existencia" ? (
        <Table
          label="Productos en existencia"
          head={
            <>
              <th className="hidden @lg/pan:table-cell">Referencia</th>
              <th>Producto</th>
              <th className="!text-right">Stock</th>
              <th className="hidden !text-right @2xl/pan:table-cell">Cobertura</th>
              <th className="hidden !text-right @3xl/pan:table-cell">Vendidas</th>
              <th className="!text-right">Precio de venta</th>
            </>
          }
        >
          {products.map((p) => {
            const stock = stockOf(p);
            const days = Math.round((stock / p.perMonth) * 30);
            return (
              <tr key={p.ref}>
                <td className="hidden whitespace-nowrap text-muted-foreground tabular-nums @lg/pan:table-cell">{p.ref}</td>
                <td className="w-full font-medium">
                  {p.name}
                  <span className="block text-xs font-normal text-muted-foreground">{p.condition}</span>
                </td>
                <td className={cn("text-right text-[15px] tabular-nums", stock <= 3 && "text-warning")}>{stock}</td>
                <td className="hidden text-right whitespace-nowrap text-muted-foreground tabular-nums @2xl/pan:table-cell">{days} días</td>
                <td className="hidden text-right text-muted-foreground tabular-nums @3xl/pan:table-cell">{p.sold}</td>
                <td className="text-right tabular-nums">{money(p.price)}</td>
              </tr>
            );
          })}
        </Table>
      ) : (
        <Table
          label="Lotes"
          head={
            <>
              <th>Lote</th>
              <th>Producto</th>
              <th className="!text-right">Piezas</th>
              <th className="!text-right">Caduca</th>
            </>
          }
        >
          {lots.map((lot) => (
            <tr key={`${lot.product.ref}-${lot.id}`}>
              <td className="font-medium whitespace-nowrap tabular-nums">{lot.id}</td>
              <td className="w-full max-w-0 truncate">{lot.product.name}</td>
              <td className="text-right tabular-nums">{lot.stock}</td>
              <td className={cn("text-right whitespace-nowrap tabular-nums", lot.expiry.endsWith("/01/2027") ? "text-warning" : "text-muted-foreground")}>
                {lot.expiry || "No caduca"}
              </td>
            </tr>
          ))}
        </Table>
      )}
    </Page>
  );
}

// ——— Entregas ———

export function DeliveriesScreen() {
  const { state, openQuote, openDialog } = useDemo();
  const [tab, setTab] = useState<"pendientes" | "entregadas">("pendientes");
  const pending = state.quotes.filter((q) => isPending(state, q, "entregar"));
  const delivered = state.quotes.filter(isDelivered);
  const rows = tab === "pendientes" ? pending : delivered;
  const missing = pending.reduce((sum, q) => sum + q.lines.reduce((n, l) => n + l.qty - l.delivered, 0), 0);

  return (
    <Page>
      <ScreenHeader title="Entregas" description="Qué toca empacar, entregar y qué va en camino" />
      <div className="grid grid-cols-2 gap-x-5 gap-y-4 @2xl/pan:grid-cols-3">
        <Indicator title="Por entregar" icon={Truck} value={String(pending.length)} note={plural(pending.length, "venta", "ventas")} />
        <Indicator title="Piezas por entregar" icon={Boxes} value={String(missing)} note="Ya apartadas con su lote" />
        <Indicator title="Entregadas" icon={PackageCheck} value={String(delivered.length)} note="Con lote y quién recibió" />
      </div>
      <Tabs
        label="Qué entregas ver"
        className="mt-6"
        value={tab}
        onChange={setTab}
        options={[
          { value: "pendientes", label: "Pendientes", count: pending.length },
          { value: "entregadas", label: "Entregadas", count: delivered.length },
        ]}
      />
      {rows.length === 0 ? (
        <p className="py-10 text-center text-[13px] text-muted-foreground">Nada pendiente por entregar.</p>
      ) : (
        <ul className="divide-y border-b">
          {rows.map((q) => {
            const status = statusOf(state, q);
            return (
              <li key={q.folio} className="grid gap-x-6 gap-y-2 py-3.5 text-[13px] @2xl/pan:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]">
                <div>
                  <button type="button" onClick={() => openQuote(q.folio)} className={linkClass}>{clientOf(q).name}</button>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                    {q.folio} <Estado tone={status.tone}>{status.label}</Estado>
                  </p>
                </div>
                <ul className="space-y-1">
                  {q.lines.map((l) => (
                    <li key={l.ref}>
                      <span className="tabular-nums">{l.qty} × </span>
                      {productOf(state, l.ref).name}
                      <span className="block text-xs text-muted-foreground">
                        {l.lots.map((lot) => lotLabel(lot.id)).join(", ") || "Lote por asignar"}
                        {l.delivered > 0 && l.delivered < l.qty ? `. ${l.delivered} de ${l.qty} entregadas` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="@2xl/pan:text-right">
                  {tab === "pendientes" ? (
                    <Button size="sm" aria-label={`Entregar ${q.folio}`} onClick={() => openDialog({ kind: "entregar", folio: q.folio })}>
                      Entregar
                    </Button>
                  ) : (
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {q.shipment?.date}
                      <span className="block">{q.shipment?.tracking ? `Guía ${q.shipment.tracking}` : q.shipment?.carrier}</span>
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}
