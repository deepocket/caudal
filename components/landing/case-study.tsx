import { Plus } from "lucide-react";
import { container, twoColumns } from "@/components/landing/section";
import { caseStudy } from "@/lib/case-study";
import { productModules } from "@/lib/product-content";
import { cn } from "@/lib/utils";

/**
 * How a real distributor runs on Caudal, area by area; each one opens to show
 * what the module includes. Native <details>: everything stays in the HTML for
 * search engines and agents, and it opens without JavaScript.
 */
export function CaseStudy() {
  return (
    <section id="artroconfort" aria-labelledby="artroconfort-titulo" className="border-t border-foreground/80">
      <div className={cn(container, "pt-14 pb-20 md:pt-20 md:pb-28")}>
        {/* ArtroConfort's own logo: never recolored, stretched or boxed. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/artroconfort.png"
          alt="ArtroConfort"
          width={819}
          height={122}
          loading="lazy"
          className="mb-8 h-auto w-44 md:mb-10 md:w-52"
        />
        <h2 id="artroconfort-titulo" className="frase-seccion max-w-[17em]">
          {caseStudy.phrase}
        </h2>
        <div className={cn(twoColumns, "mt-6 md:mt-8")}>
          <p className="cuerpo max-w-[34em] text-muted-foreground md:col-start-2">
            {caseStudy.intro} Toque cada área para ver lo que incluye.
          </p>
        </div>
        <div className="mt-10 border-b md:mt-14">
          {productModules.map((module) => (
            <details key={module.key} className="group border-t">
              <summary
                className={cn(
                  twoColumns,
                  "relative cursor-pointer list-none py-5 outline-none focus-visible:bg-muted md:py-6 [&::-webkit-details-marker]:hidden",
                )}
              >
                <h3 className="pr-10 text-[1.0625rem] leading-[1.6] font-medium">{module.name}</h3>
                <p className="cuerpo pr-10 text-muted-foreground">{module.description}</p>
                <Plus
                  className="absolute top-6 right-1 size-5 transition-transform duration-200 ease-salida group-open:rotate-45 md:top-7"
                  strokeWidth={1.4}
                  aria-hidden
                />
              </summary>
              <div className={cn(twoColumns, "pb-7")}>
                <ul className="cuerpo max-w-[34em] space-y-1.5 md:col-start-2">
                  {module.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="grid grid-cols-[1.25rem_1fr] before:mt-[0.8em] before:h-px before:w-2.5 before:bg-foreground before:content-['']"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
        <div className={cn(twoColumns, "mt-12 items-end md:mt-20")}>
          <p className="font-display text-[clamp(4.5rem,3rem+6vw,8rem)] leading-[0.9] font-light tracking-[-0.045em] tabular-nums">
            {caseStudy.figure.value}
          </p>
          <p className="titulo mt-5 max-w-[17em] text-pretty md:mt-0">{caseStudy.figure.label}</p>
        </div>
      </div>
    </section>
  );
}
