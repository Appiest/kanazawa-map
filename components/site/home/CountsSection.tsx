import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { ActionLink } from "@/components/site/ActionLink";
import { LiveMap } from "@/components/site/counts/LiveMap";
import { PeopleCount } from "@/components/site/counts/PeopleCount";
import { Reveal } from "@/components/site/Reveal";
import { APP_NAME } from "@/lib/config";
import { SITE } from "@/lib/content";
import { countsPath } from "@/lib/paths";
import type { AnchorPlace } from "@/lib/pins/types";

type Props = { anchors: AnchorPlace[]; people: number | null };

export function CountsSection({ anchors, people }: Props) {
  return (
    <section className="site-section bg-frame-deep">
      <div className="site-container">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div className="max-w-2xl">
            <h2 className="type-title">{APP_NAME}</h2>
            <p className="type-lede mt-4 text-frame-text-muted">{SITE.tagline}</p>
          </div>
          <PeopleCount people={people} />
        </Reveal>
        <LiveMap anchors={anchors} className="mt-10 h-[70svh] min-h-112" />
        <div className="mt-6 flex flex-wrap gap-3">
          <ActionLink href={countsPath("/map")}>
            Open the full map
            <ArrowRightIcon size={18} aria-hidden />
          </ActionLink>
          <ActionLink href="/counts" variant="onFrameQuiet">
            See how {APP_NAME} works
          </ActionLink>
        </div>
      </div>
    </section>
  );
}
