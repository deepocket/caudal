import { Phone } from "lucide-react";
import { DemoButton } from "@/components/demo-button";
import { CallLink } from "@/components/landing/call-link";
import { container } from "@/components/landing/section";
import { Wordmark } from "@/components/wordmark";
import { sections } from "@/lib/sections";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className={cn(container, "flex h-16 items-center justify-between gap-6 md:h-[72px]")}>
        <Wordmark />
        <nav aria-label="Principal" className="hidden items-center gap-7 lg:flex">
          {sections.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="rounded-sm text-[15px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <CallLink className="hidden text-[15px] md:inline" />
          <CallLink className="grid size-10 place-items-center rounded-md border border-input md:hidden">
            <Phone className="size-4" strokeWidth={1.6} aria-hidden />
          </CallLink>
          <DemoButton />
        </div>
      </div>
    </header>
  );
}
