import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// The card WhatsApp, LinkedIn, X and search results show for a shared link: a
// white sheet, the wordmark and the main phrase in one ink, built at build time.

export const alt = "Caudal: CRM para distribuidoras de material quirúrgico en México";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ink = "#1f3a1d";
const soft = "#4f6b4a";

const light = readFile(join(process.cwd(), "assets/fonts/InterDisplay-Light.ttf"));
const medium = readFile(join(process.cwd(), "assets/fonts/Inter-Medium.ttf"));
const wordmark = readFile(join(process.cwd(), "public/caudal-wordmark.svg"));

export default async function Image() {
  const [display, text, logo] = await Promise.all([light, medium, wordmark]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          color: ink,
          padding: "60px 72px 52px",
        }}
      >
        <img src={`data:image/svg+xml;base64,${logo.toString("base64")}`} width={149} height={56} alt="" style={{ marginLeft: -9 }} />
        <div
          style={{
            display: "flex",
            maxWidth: 1056,
            fontFamily: "Inter Display",
            fontSize: 76,
            lineHeight: 1.08,
            letterSpacing: -2.4,
          }}
        >
          {site.headline}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `1.5px solid ${ink}`,
            paddingTop: 24,
            fontFamily: "Inter",
            fontSize: 26,
            letterSpacing: -0.4,
            color: soft,
          }}
        >
          <div style={{ display: "flex" }}>Cotice, compre, entregue, facture y cobre</div>
          <div style={{ display: "flex" }}>{site.domain}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter Display", data: display, weight: 300, style: "normal" },
        { name: "Inter", data: text, weight: 500, style: "normal" },
      ],
    },
  );
}
