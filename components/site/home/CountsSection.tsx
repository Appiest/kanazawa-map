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

/**
 * The map sheet lies across the line where the navy turns deeper, so it
 * belongs to the section above it and the one below. On a wide screen a
 * string runs from its lower edge down to the form in the next section.
 */
export function CountsSection({ anchors, people }: Props) {
  return (
    <section>
      <div className="site-section pb-10">
        <Reveal className="site-container flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div className="max-w-2xl">
            <h2 className="type-title">{APP_NAME}</h2>
            <p className="type-lede mt-4 text-frame-text-muted">{SITE.tagline}</p>
          </div>
          <PeopleCount people={people} />
        </Reveal>
      </div>
      <div className="band-split">
        <div className="site-container">
          <LiveMap anchors={anchors} className="h-[70svh] min-h-112" />
        </div>
      </div>
      <div className="bg-frame-deep">
        <div className="site-container">
          <div className="relative flex flex-wrap gap-3 pt-6 pb-14">
            <ActionLink href={countsPath("/map")} variant="onFrameQuiet">
              Open the full map
              <ArrowRightIcon size={18} weight="bold" aria-hidden />
            </ActionLink>
            <ActionLink href="/counts" variant="onFrameQuiet">
              See how {APP_NAME} works
            </ActionLink>
            <span className="form-string thread absolute inset-y-0 hidden text-accent lg:block" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
