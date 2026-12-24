import { cn } from "@/lib/utils";

// The editorial grid of ArtroConfort's documents, on the web: the main phrase
// starts at the left margin and the text that explains it starts at 42 %. What
// follows is something to look at or to use, never another column of text.

export const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10";
export const twoColumns = "md:grid md:grid-cols-[42fr_58fr]";

export function Section({
  id,
  phrase,
  intro,
  before,
  children,
}: {
  id: string;
  phrase: string;
  intro?: React.ReactNode;
  before?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`}>
      <div className={cn(container, "py-11 md:py-20")}>
        {before}
        <h2 id={`${id}-titulo`} className="frase-seccion max-w-[17em]">
          {phrase}
        </h2>
        {intro ? (
          <div className={cn(twoColumns, "mt-5 md:mt-8")}>
            <div className="cuerpo max-w-[34em] text-muted-foreground md:col-start-2">{intro}</div>
          </div>
        ) : null}
        {children ? <div className="mt-8 md:mt-12">{children}</div> : null}
      </div>
    </section>
  );
}
