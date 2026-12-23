"use client";

import { createContext, useContext, useEffect, useId, useRef } from "react";
import { X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Action, Pending, State } from "./model";

// Piezas chicas del demo. Copian las del CRM (caudal-app): mismos botones,
// pestañas, estados e indicadores, un punto más compactos para caber aquí.

export type Screen =
  | "dashboard"
  | "clientes"
  | "cotizaciones"
  | "facturacion"
  | "cobranza"
  | "compras"
  | "inventario"
  | "entregas";

export type DialogState =
  | { kind: "cobrar" | "facturar" | "entregar"; folio: string }
  | { kind: "nueva" }
  | { kind: "estados" };

export type Filter = { pending: Pending | null; search: string };

type DemoContextValue = {
  state: State;
  dispatch: (action: Action) => void;
  screen: Screen;
  go: (screen: Screen) => void;
  selected: string | null;
  /** Abre una cotización en su pantalla, desde cualquier otra. */
  openQuote: (folio: string) => void;
  closeQuote: () => void;
  filter: Filter;
  setFilter: (filter: Filter) => void;
  openDialog: (dialog: DialogState) => void;
  accept: (folio: string) => void;
  notify: (message: string) => void;
  silent: boolean;
};

export const DemoContext = createContext<DemoContextValue | null>(null);

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo se usa dentro de CrmDemo");
  return value;
}

const formatters = {
  full: new Intl.NumberFormat("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  whole: new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 }),
};

export const money = (n: number) => `$${formatters.full.format(n)}`;
export const wholeMoney = (n: number) => `$${formatters.whole.format(n)}`;

/** Los montos, u ocultos si el visitante apaga el ojo (el modo silencioso del CRM). */
export function useMoney() {
  const { silent } = useDemo();
  return {
    money: (n: number) => (silent ? "$•••,•••" : money(n)),
    whole: (n: number) => (silent ? "$•••,•••" : wholeMoney(n)),
  };
}

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const buttonStyles = {
  solid: "border border-primary bg-primary text-primary-foreground hover:bg-primary/90",
  outline: "border border-input bg-background hover:bg-muted",
  ghost: "border border-transparent hover:bg-muted",
};

export function Button({
  variant = "outline",
  size = "md",
  className,
  ...props
}: React.ComponentProps<"button"> & { variant?: keyof typeof buttonStyles; size?: "md" | "sm" }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-[background-color,scale] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-3.5 [&_svg]:shrink-0",
        size === "md" ? "h-9 px-3.5 text-[13px]" : "h-8 px-2.5 text-xs",
        buttonStyles[variant],
        className,
      )}
      {...props}
    />
  );
}

export function Estado({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={cn("estado text-xs", tone)}>{children}</span>;
}

export function ScreenHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h3 className="font-display text-[26px] leading-8 font-light tracking-[-0.02em]">{title}</h3>
        {description ? <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p> : null}
      </div>
      {action ? <div className="flex items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function Tabs<T extends string>({
  label,
  value,
  options,
  onChange,
  small = false,
  className,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
  small?: boolean;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex max-w-full gap-5 overflow-x-auto [scrollbar-width:none]",
        !small && "shadow-[inset_0_-1px_0_var(--border)]",
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "shrink-0 border-b-2 whitespace-nowrap transition-colors outline-none focus-visible:bg-muted",
            small ? "h-8 text-xs" : "h-9 text-[13px]",
            value === option.value
              ? "border-foreground font-medium"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
          {option.count === undefined ? null : (
            <span className="ml-1.5 font-normal tabular-nums">{option.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Indicator({
  title,
  icon: Icon,
  value,
  note,
  alert = false,
  share,
}: {
  title: string;
  icon?: LucideIcon;
  value: string;
  note?: string;
  alert?: boolean;
  /** 0 a 1: la barrita con la parte del total. */
  share?: number;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 border-t pt-2.5 pb-1">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {Icon ? <Icon aria-hidden className={cn("size-3.5 shrink-0", alert && "text-warning")} /> : null}
        <span className="truncate">{title}</span>
      </p>
      <p
        className={cn(
          "truncate font-display text-[24px] leading-7 font-light tracking-[-0.02em] tabular-nums",
          alert && "text-destructive",
        )}
      >
        {value}
      </p>
      {share === undefined ? null : (
        <span aria-hidden className="block h-1 overflow-hidden rounded-full bg-secondary">
          <span
            className="block h-full rounded-full bg-destructive/70"
            style={{ width: `${Math.round(share * 100)}%` }}
          />
        </span>
      )}
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
    </div>
  );
}

/** Tabla del CRM: solo líneas horizontales finas y encabezados chicos en verde suave. */
export function Table({ head, children, label }: { head: React.ReactNode; children: React.ReactNode; label: string }) {
  return (
    <table aria-label={label} className="w-full border-y text-[13px]">
      <thead>
        <tr className="border-b text-left text-xs text-muted-foreground [&>th]:py-2 [&>th]:pr-3 [&>th]:font-normal [&>th]:whitespace-nowrap [&>th:last-child]:pr-1">
          {head}
        </tr>
      </thead>
      <tbody className="divide-y [&>tr>td]:py-2.5 [&>tr>td]:pr-3 [&>tr>td]:align-top [&>tr>td:last-child]:pr-1">
        {children}
      </tbody>
    </table>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border-y py-10 text-center text-[13px] text-muted-foreground">{children}</p>;
}

export const inputClass =
  "h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-[16px] outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 sm:text-[13px]";

export function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-xs font-medium">{label}</span>
      {children}
    </label>
  );
}

const focusable =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Las ventanas viven dentro del marco del demo, no sobre toda la página. */
export function Dialog({
  title,
  description,
  onClose,
  footer,
  children,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);

  // El foco entra al abrir, no se sale mientras está abierta y regresa al cerrar.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => previous?.focus({ preventScroll: true });
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !panel.current) return;
    const items = Array.from(panel.current.querySelectorAll<HTMLElement>(focusable));
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panel.current)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <div
      className="absolute inset-0 z-30 flex animate-in items-end justify-center bg-foreground/20 duration-150 fade-in @3xl/demo:items-center @3xl/demo:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="flex max-h-[94%] w-full animate-in flex-col rounded-t-xl border bg-background outline-none duration-200 ease-salida slide-in-from-bottom-3 @3xl/demo:max-h-full @3xl/demo:max-w-[460px] @3xl/demo:rounded-xl"
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3">
          <div>
            <p id={titleId} className="font-display text-[22px] leading-7 font-light tracking-[-0.02em]">
              {title}
            </p>
            {description ? <p className="mt-1 text-[13px] text-muted-foreground">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-mr-1.5 grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">{children}</div>
        <div className="flex justify-end gap-2 border-t px-5 py-3">{footer}</div>
      </div>
    </div>
  );
}
