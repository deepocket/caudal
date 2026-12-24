"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import {
  Check,
  Ellipsis,
  Eye,
  EyeOff,
  FileText,
  HandCoins,
  LayoutDashboard,
  Receipt,
  RotateCcw,
  ShoppingCart,
  Truck,
  UsersRound,
  Warehouse,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DashboardScreen } from "./dashboard-screen";
import { DeliveryDialog, InvoiceDialog, NewQuoteDialog, PaymentDialog, StatementsDialog } from "./dialogs";
import { GUIDED, guide, initialState, isDelivered, isInvoiced, isPaid, isSale, reducer, type Pending } from "./model";
import { QuotesScreen } from "./quotes-screen";
import {
  ClientsScreen,
  CollectionsScreen,
  DeliveriesScreen,
  InventoryScreen,
  InvoicesScreen,
  PurchasesScreen,
} from "./screens";
import { DemoContext, type DialogState, type Filter, type Screen } from "./ui";

// Mismo orden, íconos y familias que el menú del CRM.
const nav: { screen: Screen; label: string; icon: typeof FileText; gap?: boolean }[] = [
  { screen: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { screen: "clientes", label: "Clientes", icon: UsersRound, gap: true },
  { screen: "cotizaciones", label: "Cotizaciones", icon: FileText, gap: true },
  { screen: "facturacion", label: "Facturación", icon: Receipt },
  { screen: "cobranza", label: "Cobranza", icon: HandCoins },
  { screen: "compras", label: "Compras", icon: ShoppingCart, gap: true },
  { screen: "inventario", label: "Inventario", icon: Warehouse },
  { screen: "entregas", label: "Entregas", icon: Truck },
];
const phoneTabs: Screen[] = ["cotizaciones", "cobranza", "inventario"];

const screens: Record<Screen, () => React.ReactNode> = {
  dashboard: DashboardScreen,
  clientes: ClientsScreen,
  cotizaciones: QuotesScreen,
  facturacion: InvoicesScreen,
  cobranza: CollectionsScreen,
  compras: PurchasesScreen,
  inventario: InventoryScreen,
  entregas: DeliveriesScreen,
};

const noFilter: Filter = { pending: null, search: "" };

export function CrmDemo() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [screen, setScreen] = useState<Screen>("cotizaciones");
  const [selected, setSelected] = useState<string | null>(GUIDED);
  const [filter, setFilter] = useState<Filter>(noFilter);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [silent, setSilent] = useState(false);
  const [more, setMore] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const toastId = useRef(0);

  const notify = useCallback((message: string) => {
    toastId.current += 1;
    setToast({ id: toastId.current, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const show = (next: Screen) => {
    setScreen(next);
    setMore(false);
  };
  // Al cambiar de pantalla, el aviso anterior ya no viene al caso.
  const go = (next: Screen) => {
    setToast(null);
    show(next);
  };
  const openQuote = (folio: string) => {
    // Desde otra pantalla, la lista se muestra completa para que el folio se vea en ella.
    if (screen !== "cotizaciones") setFilter(noFilter);
    setSelected(folio);
    show("cotizaciones");
  };
  const accept = (folio: string) => {
    dispatch({ type: "aceptar", folio });
    notify("Cotización aceptada. Inventario descontado");
  };

  const { steps, next, hint } = guide(state);
  const guided = state.quotes.find((q) => q.folio === GUIDED)!;

  function openDialog(next: DialogState) {
    setToast(null);
    setDialog(next);
  }

  function runStep(step: Pending) {
    setFilter(noFilter);
    openQuote(GUIDED);
    if (step === "aceptar") {
      if (!isSale(guided)) accept(GUIDED);
      return;
    }
    const done = { cobrar: isPaid(state, guided), facturar: isInvoiced(guided), entregar: isDelivered(guided) }[step];
    if (!done) openDialog({ kind: step, folio: GUIDED });
  }

  function reset() {
    dispatch({ type: "reiniciar" });
    setDialog(null);
    setFilter(noFilter);
    setSilent(false);
    openQuote(GUIDED);
    notify("Demo reiniciado");
  }

  const ActiveScreen = screens[screen];
  const quote = dialog && "folio" in dialog ? state.quotes.find((q) => q.folio === dialog.folio) : undefined;
  const close = () => setDialog(null);

  return (
    <DemoContext.Provider
      value={{
        state,
        dispatch,
        screen,
        go,
        selected,
        openQuote,
        closeQuote: () => setSelected(null),
        filter,
        setFilter,
        openDialog,
        accept,
        notify,
        silent,
      }}
    >
      {/* data-nosnippet: los registros son de ejemplo y no deben salir en buscadores. */}
      <div data-nosnippet className="@container/demo">
        {/* La guía va fuera de la ventana: es la página hablando, no el CRM. */}
        <div className="mb-5 flex flex-col gap-x-10 gap-y-3 max-sm:px-2 @3xl/demo:mb-6 @3xl/demo:flex-row @3xl/demo:items-center @3xl/demo:justify-between">
          <p
            aria-live="polite"
            className="min-h-[2lh] font-display text-[1.25rem] leading-[1.3] font-light tracking-[-0.015em] text-pretty @3xl/demo:min-h-0 @3xl/demo:text-[1.5rem]"
          >
            {hint}
          </p>
          <div className="flex items-center justify-between gap-2 @sm/demo:gap-4 @3xl/demo:shrink-0 @3xl/demo:justify-end @3xl/demo:gap-8">
            <ol aria-label={`Recorrido de la venta ${GUIDED}`} className="flex items-center gap-2 @xs/demo:gap-3 @sm/demo:gap-4 @lg/demo:gap-5">
              {steps.map((step) => (
                <li key={step.key}>
                  <button
                    type="button"
                    disabled={step.key !== "aceptar" && !isSale(guided)}
                    onClick={() => runStep(step.key)}
                    aria-current={next === step.key ? "step" : undefined}
                    className={cn(
                      "estado h-8 rounded-sm text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring @lg/demo:text-[15px]",
                      step.done ? "estado-completo" : next === step.key ? "estado-firme font-medium underline underline-offset-4" : "estado-inicial",
                    )}
                  >
                    {step.label}
                    {step.done ? <span className="sr-only"> (listo)</span> : null}
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-8 min-w-6 items-center justify-center gap-1.5 rounded-md text-[13px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring @lg/demo:text-[15px]"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              <span className="sr-only @md/demo:not-sr-only">Reiniciar</span>
            </button>
          </div>
        </div>

        {/* La ventana del programa: de aquí hacia adentro, todo es el CRM. */}
        <div className="hoja overflow-hidden rounded-xl">
          <div className="grid h-10 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b bg-muted px-4 text-[13px] text-muted-foreground">
            <span aria-hidden className="flex gap-1.5">
              {[0, 1, 2].map((dot) => (
                <span key={dot} className="size-2.5 rounded-full border border-muted-foreground/50" />
              ))}
            </span>
            <p>Demo con datos de ejemplo</p>
          </div>
          <div className="relative flex h-[640px] @3xl/demo:h-[660px]">
            <nav aria-label="Pantallas del demo" className="hidden w-[196px] shrink-0 flex-col border-r px-3 pt-4 pb-3 @3xl/demo:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/caudal-wordmark.svg" alt="" width={75} height={28} className="mb-4 ml-2.5 h-7 w-auto self-start" />
              <ul className="flex-1 space-y-0.5">
                {nav.map(({ screen: target, label, icon: Icon, gap }) => {
                  const active = target === screen;
                  return (
                    <li key={target} className={cn(gap && "pt-3")}>
                      <button
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => go(target)}
                        className={cn(
                          "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active ? "bg-muted font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <Icon className="size-[17px]" strokeWidth={active ? 2 : 1.6} aria-hidden />
                        {label}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center gap-2 pl-1.5">
                <span aria-hidden className="grid size-7 place-items-center rounded-full bg-secondary text-xs font-medium">A</span>
                <span className="flex-1 text-[13px]">@ana</span>
                <SilentButton silent={silent} onToggle={() => setSilent((value) => !value)} />
              </div>
            </nav>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="min-h-0 flex-1">
                <ActiveScreen />
              </div>
              <nav aria-label="Pantallas del demo" className="relative grid grid-cols-4 border-t @3xl/demo:hidden">
                {more ? (
                  <div className="absolute inset-x-0 bottom-full z-20 border-t bg-background px-3 py-3">
                    <ul className="grid grid-cols-2 gap-1">
                      {nav
                        .filter((item) => !phoneTabs.includes(item.screen))
                        .map(({ screen: target, label, icon: Icon }) => (
                          <li key={target}>
                            <button
                              type="button"
                              onClick={() => go(target)}
                              className={cn("flex h-11 w-full items-center gap-2.5 rounded-md px-2.5 text-[14px]", target === screen && "bg-muted font-medium")}
                            >
                              <Icon className="size-[18px]" strokeWidth={1.6} aria-hidden />
                              {label}
                            </button>
                          </li>
                        ))}
                    </ul>
                  </div>
                ) : null}
                {nav
                  .filter((item) => phoneTabs.includes(item.screen))
                  .map(({ screen: target, label, icon: Icon }) => (
                    <PhoneTab key={target} label={label} icon={Icon} active={!more && target === screen} onClick={() => go(target)} />
                  ))}
                <PhoneTab
                  label="Más"
                  icon={Ellipsis}
                  expanded={more}
                  active={more || !phoneTabs.includes(screen)}
                  onClick={() => setMore((value) => !value)}
                />
              </nav>
            </div>

            {dialog?.kind === "nueva" ? <NewQuoteDialog onClose={close} /> : null}
            {dialog?.kind === "estados" ? <StatementsDialog onClose={close} /> : null}
            {quote && dialog?.kind === "cobrar" ? <PaymentDialog quote={quote} onClose={close} /> : null}
            {quote && dialog?.kind === "facturar" ? <InvoiceDialog quote={quote} onClose={close} /> : null}
            {quote && dialog?.kind === "entregar" ? <DeliveryDialog quote={quote} onClose={close} /> : null}

            <div role="status" className="pointer-events-none absolute inset-x-3 bottom-[4.5rem] z-40 flex justify-center @3xl/demo:bottom-5">
              {toast ? (
                <p
                  key={toast.id}
                  className="flex animate-in items-center gap-2 rounded-md border border-input bg-background px-3.5 py-2 text-[13px] duration-200 ease-salida fade-in slide-in-from-bottom-2"
                >
                  <Check className="size-3.5 shrink-0" aria-hidden />
                  {toast.message}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </DemoContext.Provider>
  );
}

function SilentButton({ silent, onToggle }: { silent: boolean; onToggle: () => void }) {
  const Icon = silent ? EyeOff : Eye;
  return (
    <button
      type="button"
      aria-pressed={silent}
      aria-label="Ocultar los montos"
      title="Ocultar los montos"
      onClick={onToggle}
      className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}

function PhoneTab({
  label,
  icon: Icon,
  active,
  expanded,
  onClick,
}: {
  label: string;
  icon: typeof FileText;
  active: boolean;
  expanded?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={active && expanded === undefined ? "page" : undefined}
      aria-expanded={expanded}
      onClick={onClick}
      className={cn(
        "flex h-14 flex-col items-center justify-center gap-1 text-[11px] outline-none focus-visible:bg-muted",
        active ? "font-medium" : "text-muted-foreground",
      )}
    >
      <Icon className="size-[19px]" strokeWidth={active ? 2 : 1.6} aria-hidden />
      {label}
    </button>
  );
}
