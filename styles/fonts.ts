import { Archivo, Hepta_Slab } from "next/font/google";

/** Body and interface text, on the website and on the map. The map's labels are built from the same family. */
const archivo = Archivo({
  subsets: ["latin", "latin-ext", "vietnamese"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

/**
 * Headings on the website. A revival of a nineteenth-century slab face drawn
 * as one variable weight axis, so a heavy word can sit beside a hairline one.
 */
const heptaSlab = Hepta_Slab({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-hepta",
});

export const fontVariables = `${archivo.variable} ${heptaSlab.variable}`;
