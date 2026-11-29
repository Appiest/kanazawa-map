import { FacebookLogoIcon, InstagramLogoIcon, LinkedinLogoIcon, TiktokLogoIcon } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { ORGANIZATION, SOCIALS, type SocialName } from "@/lib/site/links";

const ICONS: Record<SocialName, Icon> = {
  Facebook: FacebookLogoIcon,
  Instagram: InstagramLogoIcon,
  LinkedIn: LinkedinLogoIcon,
  TikTok: TiktokLogoIcon,
};

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex items-center ${className}`}>
      {SOCIALS.map(({ name, href }) => {
        const Glyph = ICONS[name];
        return (
          <li key={name}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${ORGANIZATION} on ${name}`}
              className="flex size-10 items-center justify-center rounded-control text-frame-text-muted transition-colors duration-150 ease-press hover:bg-frame-raised hover:text-frame-text"
            >
              <Glyph size={20} weight="bold" aria-hidden />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
