import Link from "next/link";
import { ORGANIZATION, SUPPORT } from "@/lib/site/links";
import { ActionLink } from "./ActionLink";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { SocialLinks } from "./SocialLinks";

const SKIP_LINK =
  "sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded-control " +
  "focus:bg-frame-text focus:px-4 focus:py-2 focus:text-frame";

export function SiteHeader() {
  return (
    <header className="rule-b sticky top-0 z-40 bg-frame/85 backdrop-blur-md">
      <a href="#content" className={SKIP_LINK}>
        Skip to content
      </a>
      <div className="site-container flex h-16 items-center gap-2">
        <Link href="/" className="mr-auto font-display text-2xl font-bold whitespace-nowrap text-frame-text sm:text-3xl">
          {ORGANIZATION}
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <NavLinks />
        </nav>
        <SocialLinks className="hidden xl:flex" />
        {/* The button brings its own display rule, so the wrapper is what hides it on a phone. The menu carries the same link there. */}
        <div className="ml-2 hidden sm:block">
          <ActionLink href={SUPPORT.href}>{SUPPORT.label}</ActionLink>
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
