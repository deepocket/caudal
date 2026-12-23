"use client";

import { useOptimistic, useState, useTransition } from "react";
import {
  Check,
  ChevronLeft,
  Inbox,
  LoaderCircle,
  Mail,
  MessageCircle,
  Phone,
  Search,
  type LucideIcon,
} from "lucide-react";
import { saveLeadNotes, setLeadStatus, type SaveResult } from "@/lib/admin/actions";
import type { LeadStoreKind } from "@/lib/leads/store";
import { leadStatuses, notesMaxLength, type Lead, type LeadStatus } from "@/lib/leads/types";
import { cn } from "@/lib/utils";

type Filter = LeadStatus | "todas";
type StatusChange = { id: string; estado: LeadStatus };

// From first contact to closed, with the CRM's own dots: hollow while it waits on
// you, solid as it moves, a check when it closes.
const statuses: Record<LeadStatus, { label: string; tone: string }> = {
  nuevo: { label: "Nuevo", tone: "estado-atencion" },
  contactado: { label: "Contactado", tone: "estado-curso" },
  demo: { label: "Demo agendada", tone: "estado-firme" },
  cliente: { label: "Cliente", tone: "estado-completo" },
  perdido: { label: "Perdido", tone: "estado-inicial" },
};

// Mexico City time, whether the server or the browser renders it.
const timeZone = "America/Mexico_City";
const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone, dateStyle: "short" });
const hourOf = new Intl.DateTimeFormat("es-MX", { timeZone, timeStyle: "short" });
const dayMonth = new Intl.DateTimeFormat("es-MX", { timeZone, day: "numeric", month: "short" });
const dayMonthYear = new Intl.DateTimeFormat("es-MX", { timeZone, dateStyle: "medium" });
const fullDate = new Intl.DateTimeFormat("es-MX", { timeZone, dateStyle: "long", timeStyle: "short" });

/** Like an inbox: the hour today, "Ayer", then the date. */
function shortWhen(iso: string) {
  const date = new Date(iso);
  const now = Date.now();
  const day = dayOf.format(date);
  if (day === dayOf.format(now)) return hourOf.format(date);
  if (day === dayOf.format(now - 86_400_000)) return "Ayer";
  return day.slice(0, 4) === dayOf.format(now).slice(0, 4) ? dayMonth.format(date) : dayMonthYear.format(date);
}

/** Case- and accent-insensitive, so "jose" finds "José". */
const fold = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** wa.me takes the international number as digits; ten digits is a Mexican number. */
function whatsappHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 10 ? `52${digits}` : digits}`;
}

function StatusChip({ status, className }: { status: LeadStatus; className?: string }) {
  return (
    <span className={cn("estado shrink-0 text-[13px]", statuses[status].tone, className)}>
      {statuses[status].label}
    </span>
  );
}

function Notice({ tone, children }: { tone: "info" | "error"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : undefined}
      className={cn(
        "mb-6 rounded-xl px-4 py-3 text-[14px] leading-relaxed",
        tone === "error" ? "border border-destructive/40 text-destructive" : "border",
      )}
    >
      {children}
    </p>
  );
}

function ContactLink({
  href,
  icon: Icon,
  external,
  children,
}: {
  href: string;
  icon: LucideIcon;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="inline-flex h-10 items-center gap-2 rounded-lg border border-input bg-background px-3.5 text-[14px] font-medium transition-colors hover:bg-muted"
    >
      <Icon className="size-4" aria-hidden />
      {children}
    </a>
  );
}

function LeadDetail({
  lead,
  onBack,
  onStatus,
}: {
  lead: Lead;
  onBack: () => void;
  onStatus: (change: StatusChange) => void;
}) {
  const [, startStatus] = useTransition();
  const [statusError, setStatusError] = useState<string | null>(null);
  const [notesPending, startNotes] = useTransition();
  const [draft, setDraft] = useState(lead.notas);
  const [notesResult, setNotesResult] = useState<SaveResult | null>(null);
  const dirty = draft.trim() !== lead.notas;

  function changeStatus(estado: LeadStatus) {
    if (estado === lead.estado) return;
    setStatusError(null);
    startStatus(async () => {
      // The chip changes now; if saving fails, it goes back on its own.
      onStatus({ id: lead.id, estado });
      const result = await setLeadStatus(lead.id, estado);
      if (!result.ok) setStatusError(result.error);
    });
  }

  function saveNotes(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotesResult(null);
    startNotes(async () => {
      setNotesResult(await saveLeadNotes(lead.id, draft));
    });
  }

  return (
    <article className="rounded-lg border p-5 md:p-7">
      <button
        type="button"
        onClick={onBack}
        className="-ml-1 mb-4 inline-flex items-center gap-1 text-[14px] font-medium lg:hidden"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Solicitudes
      </button>

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[1.75rem] leading-tight font-light tracking-[-0.02em] break-words">
            {lead.empresa}
          </h2>
          <p className="mt-1 text-[15px]">{lead.contacto}</p>
        </div>
        <StatusChip status={lead.estado} className="mt-1.5" />
      </div>
      <p className="mt-1 text-[13px] text-muted-foreground">
        Recibida el{" "}
        <time dateTime={lead.created_at} suppressHydrationWarning>
          {fullDate.format(new Date(lead.created_at))}
        </time>
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <ContactLink href={`tel:${lead.telefono.replace(/[^\d+]/g, "")}`} icon={Phone}>
          Llamar
        </ContactLink>
        <ContactLink href={whatsappHref(lead.telefono)} icon={MessageCircle} external>
          WhatsApp
        </ContactLink>
        <ContactLink href={`mailto:${lead.correo}`} icon={Mail}>
          Correo
        </ContactLink>
      </div>

      <dl className="mt-6 divide-y border-y text-[14px]">
        <div className="grid gap-1 py-3 sm:grid-cols-[110px_1fr] sm:gap-4">
          <dt className="text-muted-foreground">Teléfono</dt>
          <dd className=" tabular-nums">{lead.telefono}</dd>
        </div>
        <div className="grid gap-1 py-3 sm:grid-cols-[110px_1fr] sm:gap-4">
          <dt className="text-muted-foreground">Correo</dt>
          <dd className="break-all">{lead.correo}</dd>
        </div>
        {lead.extra ? (
          <div className="grid gap-1 py-3 sm:grid-cols-[110px_1fr] sm:gap-4">
            <dt className="text-muted-foreground">Mensaje</dt>
            <dd className="leading-relaxed whitespace-pre-line">{lead.extra}</dd>
          </div>
        ) : null}
      </dl>

      <fieldset className="mt-6">
        <legend className="text-[14px] font-medium">Estado</legend>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {leadStatuses.map((estado) => {
            const active = lead.estado === estado;
            return (
              <button
                key={estado}
                type="button"
                aria-pressed={active}
                onClick={() => changeStatus(estado)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-md border px-3.5 text-[13.5px] transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input hover:bg-muted",
                )}
              >
                {statuses[estado].label}
              </button>
            );
          })}
        </div>
        {statusError ? (
          <p role="alert" className="mt-2 text-[13px] text-destructive">
            {statusError}
          </p>
        ) : null}
      </fieldset>

      <form onSubmit={saveNotes} className="mt-6">
        <label htmlFor="lead-notas" className="text-[14px] font-medium">
          Notas
        </label>
        <textarea
          id="lead-notas"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setNotesResult(null);
          }}
          rows={5}
          maxLength={notesMaxLength}
          placeholder="Qué platicaron, qué sigue, cuándo volver a llamar…"
          className="mt-2 w-full resize-y rounded-lg border border-input bg-background px-3.5 py-3 text-[15px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!dirty || notesPending}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-[14px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
          >
            {notesPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
            {notesPending ? "Guardando…" : "Guardar notas"}
          </button>
          <p aria-live="polite" className="text-[13px]">
            {notesResult?.ok && !dirty ? (
              <span className="inline-flex items-center gap-1">
                <Check className="size-3.5" aria-hidden />
                Guardado
              </span>
            ) : notesResult && !notesResult.ok ? (
              <span className="text-destructive">{notesResult.error}</span>
            ) : null}
          </p>
        </div>
      </form>
    </article>
  );
}

export function LeadsBoard({
  leads,
  storage,
  loadFailed,
}: {
  leads: Lead[];
  storage: LeadStoreKind | null;
  loadFailed: boolean;
}) {
  const [shown, showStatus] = useOptimistic(leads, (current, change: StatusChange) =>
    current.map((lead) => (lead.id === change.id ? { ...lead, estado: change.estado } : lead)),
  );
  const [filter, setFilter] = useState<Filter>("todas");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const counts = Object.fromEntries(leadStatuses.map((estado) => [estado, 0])) as Record<LeadStatus, number>;
  for (const lead of shown) counts[lead.estado] += 1;

  const needle = fold(query.trim());
  const visible = shown.filter(
    (lead) =>
      (filter === "todas" || lead.estado === filter) &&
      (!needle || fold(`${lead.empresa} ${lead.contacto} ${lead.correo} ${lead.telefono}`).includes(needle)),
  );
  const selected = shown.find((lead) => lead.id === selectedId) ?? null;

  function select(id: string) {
    setSelectedId(id);
    // On phones the detail takes the list's place: start it at the top.
    if (!window.matchMedia("(min-width: 1024px)").matches) window.scrollTo({ top: 0 });
  }

  const notices = (
    <>
      {storage === null ? (
        <Notice tone="info">
          Aquí todavía no se guardan las solicitudes: conecta Supabase (instrucciones en el README).
          Mientras tanto siguen llegando a tu correo.
        </Notice>
      ) : null}
      {loadFailed ? (
        <Notice tone="error">No pudimos leer las solicitudes. Recarga la página en un momento.</Notice>
      ) : null}
    </>
  );

  if (shown.length === 0) {
    return (
      <>
        {notices}
        {storage && !loadFailed ? (
          <div className="rounded-lg border px-6 py-16 text-center">
            <Inbox className="mx-auto size-6" strokeWidth={1.4} aria-hidden />
            <p className="mt-5 text-[17px] font-medium">Aún no hay solicitudes</p>
            <p className="mt-1.5 text-[15px] text-muted-foreground">
              Cuando alguien llene el formulario de la página, aparece aquí.
            </p>
          </div>
        ) : null}
      </>
    );
  }

  return (
    <>
      {notices}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
        <section aria-label="Lista de solicitudes" className={selected ? "hidden lg:block" : undefined}>
          <label className="flex h-11 items-center gap-2.5 rounded-lg border border-input px-3.5 text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
            <Search className="size-4 shrink-0" aria-hidden />
            <span className="sr-only">Buscar</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Empresa, nombre, correo o teléfono"
              className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
            />
          </label>

          <div role="group" aria-label="Filtrar por estado" className="mt-3 flex flex-wrap gap-1.5">
            {(["todas", ...leadStatuses] as const).map((value) => {
              const active = filter === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(value)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-[13px] transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input hover:bg-muted",
                  )}
                >
                  {value === "todas" ? "Todas" : statuses[value].label}
                  <span className={cn("tabular-nums", active ? "text-primary-foreground/70" : "text-muted-foreground")}>
                    {value === "todas" ? shown.length : counts[value]}
                  </span>
                </button>
              );
            })}
          </div>

          {visible.length > 0 ? (
            <ul className="mt-4 divide-y overflow-hidden rounded-lg border">
              {visible.map((lead) => {
                const current = lead.id === selectedId;
                return (
                  <li key={lead.id}>
                    <button
                      type="button"
                      aria-current={current ? "true" : undefined}
                      onClick={() => select(lead.id)}
                      className={cn(
                        "block w-full px-4 py-3.5 text-left transition-colors",
                        current ? "bg-muted shadow-[inset_2px_0_0_var(--foreground)]" : "hover:bg-muted",
                      )}
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-[15px] font-medium">{lead.empresa}</span>
                        <time
                          dateTime={lead.created_at}
                          suppressHydrationWarning
                          className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums"
                        >
                          {shortWhen(lead.created_at)}
                        </time>
                      </span>
                      <span className="mt-1 flex items-center justify-between gap-3">
                        <span className="truncate text-[14px] text-muted-foreground">{lead.contacto}</span>
                        <StatusChip status={lead.estado} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-lg border px-4 py-10 text-center text-[14px] text-muted-foreground">
              Ninguna solicitud coincide.
            </p>
          )}

          {storage === "file" ? (
            <p className="mt-3 text-[12.5px] text-muted-foreground">
              Guardadas en este equipo, en <code className="font-mono">.data/leads.json</code>.
            </p>
          ) : null}
        </section>

        <section aria-label="Detalle de la solicitud" className={cn("lg:sticky lg:top-6", !selected && "hidden lg:block")}>
          {selected ? (
            <LeadDetail key={selected.id} lead={selected} onBack={() => setSelectedId(null)} onStatus={showStatus} />
          ) : (
            <div className="grid place-items-center rounded-lg border border-dashed px-6 py-24 text-center text-[15px] text-muted-foreground">
              Elige una solicitud para ver sus datos.
            </div>
          )}
        </section>
      </div>
    </>
  );
}
