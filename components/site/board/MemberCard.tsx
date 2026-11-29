import Image from "next/image";
import { LinkedinLogoIcon } from "@phosphor-icons/react/ssr";
import type { BoardMember } from "@/lib/site/board";

/**
 * A board member as an instant photo: a paper frame, the portrait, and the
 * name written underneath. The same object as the pile on the home page.
 */
export function MemberCard({ member }: { member: BoardMember }) {
  return (
    <li className="flex flex-col rounded-tag bg-bg-surface p-3 text-text-body shadow-xl transition-[rotate,translate] duration-300 ease-settle odd:-rotate-1 even:rotate-1 hover:-translate-y-1 hover:rotate-0">
      <Image
        src={member.portrait}
        alt={`Portrait of ${member.name}`}
        sizes="(min-width: 1280px) 220px, (min-width: 640px) 45vw, 90vw"
        className="aspect-square w-full object-cover outline-1 -outline-offset-1 outline-black/10"
      />
      <div className="flex flex-1 flex-col px-1 pt-4 pb-1">
        <h2 className="type-subheading text-text-primary">{member.name}</h2>
        <p className="mt-0.5 text-base font-semibold text-accent-text">{member.role}</p>
        <p className="type-note mt-3 mb-4 text-text-body">{member.work}</p>
        <a
          href={member.linkedIn}
          target="_blank"
          rel="noreferrer"
          aria-label={`${member.name} on LinkedIn`}
          className="mt-auto -ml-2 flex h-10 items-center gap-2 self-start rounded-control px-2 text-sm font-medium text-text-primary transition-colors duration-150 ease-press hover:bg-bg-hover"
        >
          <LinkedinLogoIcon size={20} aria-hidden />
          LinkedIn
        </a>
      </div>
    </li>
  );
}
