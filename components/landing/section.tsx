import { cn } from "@/lib/utils";

// The editorial grid of ArtroConfort's documents, on the web: a thin line edge
// to edge opens each section, the main phrase starts at the left margin, and
// everything else is two columns with the text starting at 42 %.

export const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10";
export const twoColumns = "md:grid md:grid-cols-[42fr_58fr]";

export function Section({
  id,
  phrase,
  intro,
  children,
}: {
  id: string;
  phrase: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="border-t border-foreground/80">
      <div className={cn(container, "pt-14 pb-20 md:pt-20 md:pb-28")}>
        <h2 id={`${id}-titulo`} className="frase-seccion max-w-[17em]">
          {phrase}
        </h2>
        {intro ? (
          <div className={cn(twoColumns, "mt-6 md:mt-8")}>
            <div className="cuerpo max-w-[34em] text-muted-foreground md:col-start-2">{intro}</div>
          </div>
        ) : null}
        {children ? <div className="mt-10 md:mt-14">{children}</div> : null}
      </div>
    </section>
  );
}

/** A soft label on the left and a large statement from 42 %, with only horizontal hairlines. */
export function Statements({ rows }: { rows: readonly { term: string; detail: string }[] }) {
  return (
    <dl className="border-b">
      {rows.map((row) => (
        <div key={row.term} className={cn(twoColumns, "items-baseline border-t py-6 md:py-8")}>
          <dt className="text-[1.0625rem] text-muted-foreground md:pr-10">{row.term}</dt>
          <dd className="titulo mt-1 max-w-[20em] text-pretty md:mt-0">{row.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
