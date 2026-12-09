import { hexOf } from "@/styles/palette";

export const SEIGAIHA_IMAGE = "seigaiha";

/**
 * The radius of one fan, in CSS pixels. The tile is two fans wide and one
 * tall, and MapLibre repeats a pattern without seams only when both sides are
 * a power of two, so this stays one.
 */
const FAN = 16;
const RINGS = [0.78, 0.56, 0.34];

/** One fan: filled with the sea so it covers the fans behind it, then its rings. */
function fan(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.beginPath();
  ctx.arc(x, y, FAN, 0, Math.PI * 2);
  ctx.fillStyle = hexOf("water", 300);
  ctx.fill();
  ctx.strokeStyle = hexOf("water", 100);
  ctx.stroke();
  for (const ring of RINGS) {
    ctx.beginPath();
    ctx.arc(x, y, FAN * ring, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/**
 * Seigaiha, the "blue ocean waves" pattern: rows of overlapping fans of
 * concentric rings. Drawn top row first, so each row hides the lower half of
 * the row behind it and only the arcs show, the way the pattern is printed.
 */
export function renderSeigaiha(pixelRatio: number): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = FAN * 2 * pixelRatio;
  canvas.height = FAN * pixelRatio;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable for the sea pattern");
  ctx.scale(pixelRatio, pixelRatio);
  ctx.lineWidth = 1.4;
  const centres: [number, number][] = [
    [FAN, -FAN / 2],
    [0, 0],
    [FAN * 2, 0],
    [FAN, FAN / 2],
    [0, FAN],
    [FAN * 2, FAN],
    [FAN, FAN * 1.5],
  ];
  for (const [x, y] of centres) fan(ctx, x, y);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}
