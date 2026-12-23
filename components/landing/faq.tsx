import { Plus } from "lucide-react";
import { Section, twoColumns } from "@/components/landing/section";
import { faq } from "@/lib/faq";
import { cn } from "@/lib/utils";

// Native <details>: answers stay in the HTML for search engines and agents,
// and the accordion works without JavaScript.
export function Faq() {
  return (
    <Section id="preguntas" phrase="Preguntas frecuentes.">
      <div className={twoColumns}>
        <div className="border-b md:col-start-2">
          {faq.map((item) => (
            <details key={item.question} className="group border-t">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 outline-none focus-visible:bg-muted [&::-webkit-details-marker]:hidden">
                <h3 className="text-[1.0625rem] leading-[1.5] font-medium">{item.question}</h3>
                <Plus
                  className="mt-0.5 mr-1 size-5 shrink-0 transition-transform duration-200 ease-salida group-open:rotate-45"
                  strokeWidth={1.4}
                  aria-hidden
                />
              </summary>
              <p className={cn("cuerpo -mt-1 max-w-[36em] pb-6 text-muted-foreground")}>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
