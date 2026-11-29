import Image from "next/image";
import { LinkedinLogoIcon } from "@phosphor-icons/react/ssr";
import type { BoardMember } from "@/lib/site/board";

/**
 * A board member as an instant photo pinned to a line: a paper frame, the
 * portrait, and the name written underneath. The frame swings a little from
 * its pin and hangs straight when pointed at.
 */
export function MemberCard({ member }: { member: BoardMember }) {
  return (
    <li className="on-line group flex">
      <div className="relative flex flex-1 origin-top flex-col rounded-tag bg-bg-surface p-3 pt-9 text-text-body shadow-xl transition-[rotate] duration-300 ease-settle group-odd:-rotate-1 group-even:rotate-1 group-hover:rotate-0">
        <span className="absolute top-2.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-frame" aria-hidden />
        <Image
          src={member.portrait}
          alt={`Portrait of ${member.name}`}
          sizes="(min-width: 1280px) 220px, (min-width: 640px) 45vw, 90vw"
          className="aspect-square w-full object-cover outline-1 -outline-offset-1 outline-black/10"
        />
        <div className="flex flex-1 flex-col px-1 pt-4 pb-1">
          <h2 className="type-subheading text-text-primary">{member.name}</h2>
          <p className="mt-1 text-base font-extrabold text-accent-text">{member.role}</p>
          <p className="type-note mt-3 mb-4 text-text-body">{member.work}</p>
          <a
            href={member.linkedIn}
            target="_blank"
            rel="noreferrer"
            aria-label={`${member.name} on LinkedIn`}
            className="mt-auto -ml-2 flex h-10 items-center gap-2 self-start rounded-control px-2 text-sm font-medium text-text-primary transition-colors duration-150 ease-press hover:bg-bg-hover"
          >
            <LinkedinLogoIcon size={20} weight="bold" aria-hidden />
            LinkedIn
          </a>
        </div>
      </div>
    </li>
  );
}
