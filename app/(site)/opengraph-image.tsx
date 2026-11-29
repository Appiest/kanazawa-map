import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { HERO } from "@/lib/site/home";
import { ORGANIZATION } from "@/lib/site/links";
import { hexOf } from "@/styles/palette";

export const alt = `${ORGANIZATION}. ${HERO.rooted} ${HERO.built}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Tags along the ground line, at uneven heights, the way the website's footer plants them. */
const PLANTED = [
  { x: 90, height: 44 }, { x: 170, height: 70 }, { x: 300, height: 36 }, { x: 395, height: 58 },
  { x: 560, height: 40 }, { x: 660, height: 76 }, { x: 745, height: 46 }, { x: 905, height: 62 },
  { x: 985, height: 34 }, { x: 1100, height: 54 },
];

function Tag({ x, height }: { x: number; height: number }) {
  return (
    <div style={{ position: "absolute", left: x, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: 30, height: 20, borderRadius: 3, background: hexOf("gold", 600) }} />
      <div style={{ width: 3, height, background: hexOf("gold", 600) }} />
    </div>
  );
}

export default async function OpengraphImage() {
  const archivo = await readFile(join(process.cwd(), "assets/fonts/Archivo-Medium.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: hexOf("brand", 900),
          padding: "84px 72px 0",
        }}
      >
        <div style={{ fontSize: 112, color: hexOf("paper", 50), letterSpacing: -2 }}>{ORGANIZATION}</div>
        <div style={{ display: "flex", fontSize: 44, marginTop: 18 }}>
          <span style={{ color: hexOf("paper", 50) }}>{HERO.rooted}</span>
          <span style={{ color: hexOf("amber", 400), marginLeft: 16 }}>{HERO.built}</span>
        </div>
        <div style={{ display: "flex", flex: 1, position: "relative", borderBottom: `3px solid ${hexOf("gold", 600)}`, marginBottom: 72 }}>
          {PLANTED.map((tag) => (
            <Tag key={tag.x} {...tag} />
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: archivo, style: "normal", weight: 500 }] },
  );
}
