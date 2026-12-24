import { Section } from "@/components/landing/section";
import { audience, market, type AudienceKey } from "@/lib/audience";
import { cn } from "@/lib/utils";

// Line drawings made of arcs, boxes and circles, in the page's only ink. They
// are drawn as the card comes into view (`.dibujo` in globals.css); every shape
// carries pathLength 1 so they all take the same time.

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** A knee through the scope: two bones facing each other and the lens coming in. */
function Articulacion() {
  return (
    <>
      {range(7).map((i) => (
        <path key={`f${i}`} pathLength={1} d={`M ${120 - 72 + i * 10} 0 V 46 A ${72 - i * 10} ${58 - i * 8} 0 0 0 ${120 + 72 - i * 10} 46 V 0`} />
      ))}
      {range(7).map((i) => (
        <path key={`t${i}`} pathLength={1} d={`M ${46 + i * 10} 220 V ${176 + i * 4} A ${74 - i * 10} ${40 - i * 4} 0 0 1 ${194 - i * 10} ${176 + i * 4} V 220`} />
      ))}
      <path pathLength={1} strokeWidth={6} strokeLinecap="round" d="M 236 78 L 172 113" />
      <path pathLength={1} d="M 168 107 L 92 112 M 171 121 L 100 134" />
    </>
  );
}

/** Three sterile boxes, each with its label and its code. */
function Cajas() {
  const boxes = [
    { x: 22, y: 128, w: 92, h: 76 },
    { x: 126, y: 128, w: 92, h: 76 },
    { x: 66, y: 40, w: 104, h: 76 },
  ];
  const bars = [0, 4, 7, 13, 16, 22, 25, 29, 35, 38, 44];
  return (
    <>
      {boxes.map((box) => (
        <g key={`${box.x}-${box.y}`}>
          <rect pathLength={1} x={box.x} y={box.y} width={box.w} height={box.h} rx={4} />
          <path pathLength={1} d={`M ${box.x} ${box.y + 18} H ${box.x + box.w} M ${box.x + box.w / 2 - 9} ${box.y} v 18 M ${box.x + box.w / 2 + 9} ${box.y} v 18`} />
          <path pathLength={1} d={bars.map((bar) => `M ${box.x + 14 + bar} ${box.y + 34} v 24`).join(" ")} />
          <circle pathLength={1} cx={box.x + box.w - 18} cy={box.y + 46} r={7} />
        </g>
      ))}
    </>
  );
}

/** A street with a hospital, a clinic and an office. */
function Hospitales() {
  const windows = (x: number, y: number, columns: number, rows: number) =>
    range(columns * rows).map((i) => {
      const left = x + (i % columns) * 17;
      const top = y + Math.floor(i / columns) * 19;
      return `M ${left} ${top} h 9 v 11 h -9 Z`;
    }).join(" ");
  return (
    <>
      <path pathLength={1} d="M 0 206 H 240" />
      <rect pathLength={1} x={78} y={46} width={84} height={160} />
      <path pathLength={1} d="M 114 60 h 12 v 10 h 10 v 12 h -10 v 10 h -12 v -10 h -10 v -12 h 10 Z" />
      <path pathLength={1} d={windows(90, 106, 4, 4)} />
      <path pathLength={1} d="M 110 206 v -18 h 20 v 18" />
      <rect pathLength={1} x={12} y={118} width={66} height={88} />
      <path pathLength={1} d={windows(23, 130, 3, 3)} />
      <path pathLength={1} d="M 162 92 L 196 72 L 230 92 V 206 H 162" />
      <path pathLength={1} d={windows(175, 106, 3, 4)} />
    </>
  );
}

/** Four areas over the same records. */
function Areas() {
  const centers = [
    [90, 80],
    [150, 80],
    [90, 140],
    [150, 140],
  ];
  return (
    <>
      {centers.flatMap(([cx, cy]) =>
        [56, 48, 40].map((r) => <circle key={`${cx}-${cy}-${r}`} pathLength={1} cx={cx} cy={cy} r={r} />),
      )}
      <circle pathLength={1} cx={120} cy={110} r={9} fill="currentColor" />
    </>
  );
}

const drawings: Record<AudienceKey, { color: string; Drawing: () => React.ReactNode }> = {
  especialidades: { color: "bg-campo", Drawing: Articulacion },
  productos: { color: "bg-yodo", Drawing: Cajas },
  clientes: { color: "bg-menta", Drawing: Hospitales },
  equipo: { color: "bg-salvia", Drawing: Areas },
};

/** Who it is for, in four cards: a strip to swipe on phones, a row on desktop. */
export function Audience() {
  return (
    <Section id="para-quien" phrase={market}>
      <ul
        tabIndex={0}
        aria-label="Para quién es Caudal"
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4"
      >
        {audience.map((row) => {
          const { color, Drawing } = drawings[row.key];
          return (
            <li
              key={row.key}
              className={cn("ficha flex w-[78vw] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl sm:w-auto sm:max-w-none", color)}
            >
              <svg
                viewBox="0 0 240 220"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.25}
                aria-hidden
                className="dibujo aspect-[240/220] w-full"
              >
                <Drawing />
              </svg>
              <div className="p-5 pt-6 sm:p-6">
                <h3 className="text-[15px] text-muted-foreground">{row.term}</h3>
                <p className="mt-1 font-display text-[1.5rem] leading-[1.2] font-light tracking-[-0.02em] text-pretty">{row.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
