import { MARKERS, type MarkerKind, type MarkerPart } from "@/styles/markers";

function paint(ctx: CanvasRenderingContext2D, part: MarkerPart) {
  const path = new Path2D(part.d);
  if (part.fill) {
    ctx.fillStyle = part.fill;
    ctx.fill(path);
  }
  if (part.stroke) {
    ctx.strokeStyle = part.stroke;
    ctx.lineWidth = part.width ?? 1;
    ctx.stroke(path);
  }
}

/**
 * Paints a marker from styles/markers.ts onto a canvas for MapLibre. Drawn
 * rather than shipped as a sprite so every marker stays tied to the palette.
 * The canvas is scaled by the device pixel ratio it is given.
 */
export function renderMarker(kind: MarkerKind, pixelRatio: number): ImageData {
  const shape = MARKERS[kind];
  const canvas = document.createElement("canvas");
  canvas.width = shape.width * pixelRatio;
  canvas.height = shape.height * pixelRatio;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable for marker rendering");
  ctx.scale(pixelRatio, pixelRatio);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const part of shape.parts) paint(ctx, part);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}
