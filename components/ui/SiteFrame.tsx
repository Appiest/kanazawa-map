import type { ReactNode } from "react";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import { SITE } from "@/lib/content";
import { SakuraBranch } from "./Sakura";

type Props = {
  children: ReactNode;
  /** Sits in the bottom band, before the sponsor. */
  footer?: ReactNode;
  /** `screen` pins the frame to the viewport for the map; `page` lets it grow with its content. */
  fit: "screen" | "page";
};

const FIT = {
  screen: { outer: "h-dvh", inner: "min-h-0 flex-1" },
  page: { outer: "min-h-dvh", inner: "flex-1" },
} as const;

/** Back to the website this map lives inside. */
function BackToHost() {
  return (
    <a
      href={SITE.host.href}
      className="absolute left-2 flex h-10 items-center gap-1.5 rounded-control px-2 text-sm text-frame-text-muted hover:text-frame-text sm:left-4"
    >
      <ArrowLeftIcon size={16} aria-hidden />
      <span>{SITE.sponsor}</span>
    </a>
  );
}

/**
 * The host site's band around every page, so anybody who arrives here from
 * Nikkei Nexus can see they never left it.
 */
export function SiteFrame({ children, footer, fit }: Props) {
  return (
    <div className={`relative flex flex-col bg-frame ${FIT[fit].outer}`}>
      <SakuraBranch className="pointer-events-none absolute top-0 -right-2 z-30 w-40 sm:w-60" />
      <header className="relative flex h-12 shrink-0 items-center justify-center px-4 sm:h-14">
        <BackToHost />
        <span className="text-lg font-semibold text-frame-text sm:text-xl">{SITE.host.name}</span>
      </header>
      <div className={`relative overflow-hidden bg-bg-landing sm:mx-4 sm:rounded-sheet ${FIT[fit].inner}`}>
        {children}
      </div>
      <footer className="flex shrink-0 flex-wrap items-center justify-center gap-x-8 gap-y-1 px-4 py-2 sm:relative sm:min-h-14">
        {footer}
        <p className={`text-sm text-frame-text-muted ${footer ? "hidden sm:absolute sm:right-6 sm:block" : ""}`}>
          Sponsored by <span className="font-medium text-frame-text">{SITE.sponsor}</span>
        </p>
      </footer>
    </div>
  );
}
