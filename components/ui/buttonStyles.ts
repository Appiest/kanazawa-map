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
  | "sitePrimary"
  | "onFrame"
  | "onFrameQuiet"
  | "onFrameIcon";

const BASE =
  "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap " +
  "disabled:pointer-events-none disabled:opacity-40";

/** The map's buttons are storybook buttons: round, and standing on a ledge they sink onto. */
const STORYBOOK = "rounded-full puffy";
const FLAT = "transition-[background-color,color,scale] duration-150 ease-press active:scale-[0.96]";
const SITE = `rounded-control ${FLAT}`;

/** Controls stay in the neutral ramp; green is reserved for people. */
const VARIANTS: Record<Variant, string> = {
  primary: `${STORYBOOK} [--ledge:var(--color-brand-950)] bg-brand-700 text-paper-50 px-5 h-11 text-sm hover:bg-brand-600`,
  quiet: `rounded-full ${FLAT} bg-transparent text-text-body px-3 h-9 text-sm hover:bg-bg-hover`,
  icon: `rounded-full ${FLAT} bg-transparent text-text-secondary size-9 hover:bg-bg-hover hover:text-text-primary`,
  /** Floats over the map, so it carries its own paper and never lets a place name show through. */
  chip: `${STORYBOOK} [--ledge:var(--color-paper-300)] bg-bg-surface text-text-body px-4 h-10 text-sm hover:bg-paper-100`,
  chipSelected: `${STORYBOOK} [--ledge:var(--color-brand-950)] bg-brand-700 text-paper-50 px-4 h-10 text-sm`,
  /** The map's main action. */
  brand: `${STORYBOOK} [--ledge:var(--color-brand-950)] bg-brand-700 text-paper-50 px-6 h-12 text-base hover:bg-brand-600`,
  /** The website's main action on a paper sheet. */
  sitePrimary: `${SITE} bg-frame text-frame-text px-5 h-11 text-base hover:bg-brand-800 shadow-sm`,
  /** The website's main action on navy: paper, so it is the brightest thing in the band. */
  onFrame: `${SITE} bg-frame-text text-frame px-5 h-11 text-base hover:bg-paper-200 shadow-sm`,
  onFrameQuiet: `${SITE} bg-frame-raised text-frame-text px-5 h-11 text-base hover:bg-brand-800`,
  onFrameIcon: `${SITE} bg-frame-raised text-frame-text size-11 hover:bg-brand-800`,
};

/** The same shape for anything that has to look like a button without being one, such as a routed link. */
export function buttonClasses(variant: Variant, className = ""): string {
  return `${BASE} ${VARIANTS[variant]} ${className}`;
}
