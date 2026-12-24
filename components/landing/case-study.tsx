import { CifraCatalogo, CifraMeses } from "@/components/fichas/cifras";
import { Comprar } from "@/components/fichas/comprar";
import { Cotizar } from "@/components/fichas/cotizar";
import { Entregar } from "@/components/fichas/entregar";
import { Escanear } from "@/components/fichas/escanear";
import { Facturar } from "@/components/fichas/facturar";
import { Ficha } from "@/components/fichas/piezas";
import { Tablero } from "@/components/fichas/tablero";
import { Tareas } from "@/components/fichas/tareas";
import { Section } from "@/components/landing/section";
import { caseStudy } from "@/lib/case-study";
import { productModule } from "@/lib/product-content";

/**
 * How a real distributor runs on Caudal, area by area: every card is a small
 * piece of the program that works on the spot, and its corner button opens what
 * the area includes. Collections has its own section, so it is not repeated here.
 */
export function CaseStudy() {
  return (
    <Section
      id="artroconfort"
      phrase={caseStudy.phrase}
      intro={
        <p>
          {caseStudy.intro} Toque las fichas: funcionan, con datos de ejemplo.
        </p>
      }
      before={
        // ArtroConfort's own logo: never recolored, stretched or boxed.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/artroconfort.png"
          alt="ArtroConfort"
          width={819}
          height={122}
          loading="lazy"
          className="mb-8 h-auto w-44 md:mb-10 md:w-52"
        />
      }
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
        <Ficha module={productModule("cotizaciones")} fondo="salvia" className="col-span-2 lg:col-span-4">
          <Cotizar />
        </Ficha>
        <Ficha module={productModule("inventario")} fondo="campo" className="col-span-2">
          <Escanear />
        </Ficha>
        <Ficha module={productModule("compras")} fondo="yodo" className="col-span-2 lg:col-span-3">
          <Comprar />
        </Ficha>
        <Ficha module={productModule("entregas")} fondo="menta" className="col-span-2 lg:col-span-3">
          <Entregar />
        </Ficha>
        <Ficha module={productModule("facturacion")} fondo="campo" className="col-span-2">
          <Facturar />
        </Ficha>
        <Ficha module={productModule("dashboard")} fondo="salvia" className="col-span-2 lg:col-span-4">
          <Tablero />
        </Ficha>
        <CifraCatalogo className="lg:col-span-2" />
        <CifraMeses className="lg:order-1 lg:col-span-2" />
        <Ficha module={productModule("equipo")} fondo="yodo" className="col-span-2">
          <Tareas />
        </Ficha>
      </div>
    </Section>
  );
}
