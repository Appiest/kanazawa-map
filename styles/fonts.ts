import { Archivo, Zen_Maru_Gothic } from "next/font/google";

/**
 * The family the map's labels are built from, and the fallback for the
 * interface. The website's own two faces are declared in app/site-fonts.css.
 */
const archivo = Archivo({
  subsets: ["latin", "latin-ext", "vietnamese"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

/**
 * The map's interface text. A rounded Japanese-designed sans whose soft stroke
 * ends match the storybook drawing of the markers, the clouds and the buttons.
 */
const zenMaru = Zen_Maru_Gothic({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-storybook",
});

export const fontVariables = `${archivo.variable} ${zenMaru.variable}`;
