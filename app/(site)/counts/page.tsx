import type { Metadata } from "next";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { ActionLink } from "@/components/site/ActionLink";
import { Legend } from "@/components/site/counts/Legend";
import { LiveMap } from "@/components/site/counts/LiveMap";
import { PeopleCount } from "@/components/site/counts/PeopleCount";
import { Reveal } from "@/components/site/Reveal";
import { FallingPetals } from "@/components/ui/Sakura";
import { APP_NAME } from "@/lib/config";
import { SITE } from "@/lib/content";
import { countsPath } from "@/lib/paths";
import { listAnchorPlaces } from "@/lib/pins/repository";
import { COUNTS_INTRO } from "@/lib/site/counts";
import { peopleOnMap } from "@/lib/site/people";

export const metadata: Metadata = {
  title: APP_NAME,
  description: SITE.tagline,
};

export const revalidate = 300;

/**
 * The introduction and the three plates of the legend come first, so somebody
 * knows what the map is before they meet it. The map then lies across the
 * line where the navy turns deeper, with its actions and the privacy note in
 * the deeper band below.
 */
export default async function CountsPage() {
  const people = await peopleOnMap();

  return (
    <>
      <section className="relative">
        <FallingPetals />
        <div className="site-container relative pt-14 lg:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div className="max-w-3xl">
              <h1 className="type-title animate-rise">{APP_NAME}</h1>
              <p className="type-lede animate-rise mt-5 text-frame-text [animation-delay:120ms]">{SITE.tagline}</p>
            </div>
            <PeopleCount people={people} />
          </div>
          <Reveal className="mt-12 lg:mt-16">
            <p className="type-lede max-w-3xl text-frame-text-muted">{COUNTS_INTRO}</p>
          </Reveal>
          <div className="mt-8 pb-14">
            <Legend />
          </div>
        </div>
      </section>
      <section>
        <div className="band-split">
          <div className="site-container">
            <LiveMap anchors={listAnchorPlaces()} className="h-[72svh] min-h-112" />
          </div>
        </div>
        <div className="site-section bg-frame-deep pt-6">
          <div className="site-container">
            <ActionLink href={countsPath("/map")} variant="onFrameQuiet">
              Open the full map
              <ArrowRightIcon size={18} weight="bold" aria-hidden />
            </ActionLink>
            <p className="type-body mt-10 max-w-3xl text-frame-text-muted">{SITE.privacy}</p>
          </div>
        </div>
      </section>
    </>
  );
}
