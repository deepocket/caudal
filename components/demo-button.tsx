import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The page's only call to action: always the same words, always the lead form. */
export function DemoButton({ className, size = "header" }: { className?: string; size?: "header" | "hero" }) {
  return (
    <a
      href={site.demoHref}
      data-cta="agendar-demo"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md bg-primary font-medium whitespace-nowrap text-primary-foreground transition-[background-color,scale] duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]",
        size === "header" ? "h-10 px-4 text-sm" : "h-12 px-6 text-base",
        className,
      )}
    >
      Agendar demo
    </a>
  );
}
