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
  { x: 560, height: 40 }, { x: 660, height: 76 }, { x: 745, height: 46 }, { x: 850, height: 62 },
  { x: 925, height: 34 }, { x: 1000, height: 54 },
];

function Tag({ x, height }: { x: number; height: number }) {
  return (
    <div style={{ position: "absolute", left: x, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: 30, height: 20, borderRadius: 3, background: hexOf("gold", 600) }} />
      <div style={{ width: 6, height, background: hexOf("gold", 600) }} />
    </div>
  );
}

/** STIX General stands in for Times New Roman here: the image is drawn on the server, which has no system fonts. */
const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

export default async function OpengraphImage() {
  const [serif, archivo] = await Promise.all([font("StixGeneral-Bold.otf"), font("Archivo-Medium.ttf")]);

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
        <div style={{ fontFamily: "Serif", fontSize: 150, color: hexOf("paper", 50) }}>{ORGANIZATION}</div>
        <div style={{ fontFamily: "Archivo", fontSize: 44, marginTop: 6, color: hexOf("amber", 400) }}>
          {`${HERO.rooted} ${HERO.built}`}
        </div>
        <div style={{ display: "flex", flex: 1, position: "relative", borderBottom: `6px solid ${hexOf("gold", 600)}`, marginBottom: 72 }}>
          {PLANTED.map((tag) => (
            <Tag key={tag.x} {...tag} />
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Serif", data: serif, style: "normal", weight: 700 },
        { name: "Archivo", data: archivo, style: "normal", weight: 500 },
      ],
    },
  );
}
