import { Archivo } from "next/font/google";

/**
 * The map's interface text, and the family its labels are built from. The
 * website's own two faces are declared in app/site-fonts.css.
 */
const archivo = Archivo({
  subsets: ["latin", "latin-ext", "vietnamese"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

export const fontVariables = archivo.variable;
