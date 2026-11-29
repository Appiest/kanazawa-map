"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { NAV } from "@/lib/site/links";
import { TagMark } from "./TagMark";

const SLIDE = { type: "spring", duration: 0.45, bounce: 0 } as const;

type Item = (typeof NAV)[number];

/** The tag is planted on the page you are on, and slides along the bar when you move. */
function NavItem({ item, current }: { item: Item; current: boolean }) {
  return (
    <li>
      <Link
        href={item.href}
        aria-current={current ? "page" : undefined}
        className={`flex h-10 items-center gap-2 rounded-control px-3 text-base whitespace-nowrap transition-colors duration-150 ease-press hover:bg-frame-raised ${
          current ? "font-medium text-frame-text" : "text-frame-text-muted hover:text-frame-text"
        }`}
      >
        {current ? (
          <motion.span layoutId="current-page-tag" transition={SLIDE} className="text-glow">
            <TagMark height={18} />
          </motion.span>
        ) : null}
        {item.label}
      </Link>
    </li>
  );
}

export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {NAV.map((item) => (
        <NavItem key={item.href} item={item} current={pathname === item.href} />
      ))}
    </ul>
  );
}
