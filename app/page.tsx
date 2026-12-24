import { Audience } from "@/components/landing/audience";
import { CaseStudy } from "@/components/landing/case-study";
import { Collections } from "@/components/landing/collections";
import { Contact } from "@/components/landing/contact";
import { Faq } from "@/components/landing/faq";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Pricing } from "@/components/landing/pricing";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { structuredDataJson } from "@/lib/structured-data";

export default function Home() {
  return (
    <div id="top" className="flex min-h-full flex-col">
      {/* Who we are and what the software does, for search engines and AI assistants. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson() }} />
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <CaseStudy />
        <Collections />
        <Audience />
        <Pricing />
        <Faq />
        <Contact />
      </main>
      <SiteFooter />
    </div>
  );
}
