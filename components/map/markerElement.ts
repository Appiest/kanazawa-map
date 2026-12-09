import { MARKERS, type MarkerKind } from "@/styles/markers";

const SVG = "http://www.w3.org/2000/svg";

/** A marker from styles/markers.ts as a DOM element, for a MapLibre Marker that has to move with the pointer. */
export function markerElement(kind: MarkerKind, height: number): HTMLElement {
  const shape = MARKERS[kind];
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", `0 0 ${shape.width} ${shape.height}`);
  svg.setAttribute("height", String(height));
  svg.setAttribute("width", String((height * shape.width) / shape.height));
  svg.setAttribute("aria-hidden", "true");
  for (const part of shape.parts) {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", part.d);
    path.setAttribute("fill", part.fill ?? "none");
    if (part.stroke) {
      path.setAttribute("stroke", part.stroke);
      path.setAttribute("stroke-width", String(part.width ?? 1));
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
    }
    svg.append(path);
  }
  const holder = document.createElement("div");
  holder.append(svg);
  return holder;
}
