/**
 * How every button looks. Kept apart from the Button component so a server-rendered link can wear the same classes.
 */
export type Variant =
  | "primary"
  | "quiet"
  | "icon"
  | "chip"
  | "chipSelected"
  | "brand"
  | "onFrame"
  | "onFrameQuiet"
  | "onFrameIcon";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap " +
  "transition-[background-color,color,scale,box-shadow] duration-150 ease-press " +
  "active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40";

/** Controls stay in the neutral ramp; green is reserved for people. */
const VARIANTS: Record<Variant, string> = {
  primary: "bg-bg-inverse text-text-inverse px-4 h-10 text-sm hover:bg-paper-800 shadow-sm",
  quiet: "bg-transparent text-text-body px-3 h-9 text-sm hover:bg-bg-hover",
  icon: "bg-transparent text-text-secondary size-9 hover:bg-bg-hover hover:text-text-primary",
  /** Floats over the map, so it carries its own paper and never lets a place name show through. */
  chip: "bg-bg-surface text-text-body px-3 h-9 text-sm shadow-sm hover:bg-bg-hover",
  chipSelected: "bg-bg-inverse text-text-inverse px-3 h-9 text-sm shadow-sm hover:bg-paper-800",
  /** The website's main action on a paper sheet. */
  brand: "bg-frame text-frame-text px-5 h-11 text-base hover:bg-brand-800 shadow-sm",
  /** The website's main action on navy: paper, so it is the brightest thing in the band. */
  onFrame: "bg-frame-text text-frame px-5 h-11 text-base hover:bg-paper-200 shadow-sm",
  onFrameQuiet: "bg-frame-raised text-frame-text px-5 h-11 text-base hover:bg-brand-800",
  onFrameIcon: "bg-frame-raised text-frame-text size-11 hover:bg-brand-800",
};

/** The same shape for anything that has to look like a button without being one, such as a routed link. */
export function buttonClasses(variant: Variant, className = ""): string {
  return `${BASE} ${VARIANTS[variant]} ${className}`;
}
