import Link from "next/link";
import { CONTACT_EMAIL, DESCRIPTOR, GET_INVOLVED, NAV, ORGANIZATION, SUPPORT } from "@/lib/site/links";
import { SocialLinks } from "./SocialLinks";
import { TagRow } from "./TagRow";

const FOOTER_LINKS = [...NAV, GET_INVOLVED, SUPPORT];

const LINK = "whitespace-nowrap text-frame-text-muted transition-colors duration-150 ease-press hover:text-frame-text";

export function SiteFooter() {
  return (
    <footer className="relative bg-frame-deep">
      <div className="site-container absolute inset-x-0 bottom-full">
        <TagRow className="text-accent" />
      </div>
      <div className="site-container grid gap-x-12 gap-y-10 py-14 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto]">
        <div className="max-w-md sm:col-span-2 lg:col-span-1">
          <p className="font-display text-3xl font-bold text-frame-text">{ORGANIZATION}</p>
          <p className="type-note mt-3 text-frame-text-muted">{DESCRIPTOR}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-3 text-base">
            {FOOTER_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={LINK}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-link text-lg text-frame-text hover:text-glow">
            {CONTACT_EMAIL}
          </a>
          <SocialLinks className="mt-3 -ml-2.5" />
        </div>
      </div>
      <p className="site-container type-note pb-8 text-frame-text-muted">
        © {new Date().getFullYear()} {ORGANIZATION}. All rights reserved.
      </p>
    </footer>
  );
}
