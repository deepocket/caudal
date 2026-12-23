import { CallLink } from "@/components/landing/call-link";
import { container, twoColumns } from "@/components/landing/section";
import { Wordmark } from "@/components/wordmark";
import { sections } from "@/lib/sections";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const linkClass = "rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function SiteFooter() {
  return (
    <footer className="border-t border-foreground/80 text-[15px] text-muted-foreground">
      <div className={cn(container, "pt-12 pb-10")}>
        <div className={twoColumns}>
          <Wordmark />
          <nav aria-label="Pie de página" className="mt-8 grid max-w-md grid-cols-2 gap-x-8 gap-y-2.5 md:mt-1">
            {sections.map((link) => (
              <a key={link.id} href={`#${link.id}`} className={linkClass}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-14 flex flex-wrap justify-between gap-x-8 gap-y-2 text-sm">
          <p>© 2026 {site.name}. Hecho en San Luis Potosí, México.</p>
          <p className="flex gap-x-6">
            <CallLink className={linkClass} />
            <a href={`mailto:${site.email}`} className={linkClass}>
              {site.email}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
