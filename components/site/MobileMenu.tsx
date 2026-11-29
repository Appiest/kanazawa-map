"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ListIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { NAV, SUPPORT } from "@/lib/site/links";
import { ActionLink } from "./ActionLink";
import { SocialLinks } from "./SocialLinks";
import { TagMark } from "./TagMark";

function MenuLinks({ pathname }: { pathname: string }) {
  return (
    <ul className="space-y-1">
      {NAV.map((item) => {
        const current = pathname === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current ? "page" : undefined}
              className="type-heading flex min-h-14 items-center gap-3 rounded-control px-2 text-frame-text"
            >
              {item.label}
              {current ? <TagMark height={24} className="text-glow" /> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The navigation on a narrow screen. A native dialog, so focus is held inside
 * it, Escape closes it and focus returns to the button that opened it.
 */
export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <div className="lg:hidden">
      <Button variant="onFrameIcon" aria-label="Open menu" onClick={() => dialog.current?.showModal()}>
        <ListIcon size={22} weight="bold" aria-hidden />
      </Button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-screen max-w-none flex-col gap-8 overscroll-contain bg-frame p-5 text-frame-text open:flex"
      >
        <div className="flex justify-end">
          <Button variant="onFrameIcon" aria-label="Close menu" onClick={() => dialog.current?.close()}>
            <XIcon size={22} weight="bold" aria-hidden />
          </Button>
        </div>
        <nav aria-label="Main">
          <MenuLinks pathname={pathname} />
        </nav>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4">
          <ActionLink href={SUPPORT.href}>{SUPPORT.label}</ActionLink>
          <SocialLinks />
        </div>
      </dialog>
    </div>
  );
}
