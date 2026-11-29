import type { Metadata } from "next";
import { ArrowRightIcon, MapPinIcon } from "@phosphor-icons/react/ssr";
import { ActionLink } from "@/components/site/ActionLink";
import { Legend } from "@/components/site/counts/Legend";
import { LiveMap } from "@/components/site/counts/LiveMap";
import { PeopleCount } from "@/components/site/counts/PeopleCount";
import { Reveal } from "@/components/site/Reveal";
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

function MapActions() {
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <ActionLink href={`${countsPath("/map")}?signin=1`}>
        <MapPinIcon size={18} weight="fill" aria-hidden />
        Put yourself on the map
      </ActionLink>
      <ActionLink href={countsPath("/map")} variant="onFrameQuiet">
        Open the full map
        <ArrowRightIcon size={18} weight="bold" aria-hidden />
      </ActionLink>
    </div>
  );
}

export default async function CountsPage() {
  const people = await peopleOnMap();

  return (
    <>
      <section className="site-container pt-14 lg:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div className="max-w-3xl">
            <h1 className="type-title animate-rise">{APP_NAME}</h1>
            <p className="type-lede animate-rise mt-5 text-frame-text [animation-delay:120ms]">{SITE.tagline}</p>
          </div>
          <PeopleCount people={people} />
        </div>
        <LiveMap anchors={listAnchorPlaces()} className="mt-10 h-[72svh] min-h-112" />
        <MapActions />
      </section>
      <section>
        <Reveal className="site-section site-container pb-12">
          <p className="type-lede max-w-3xl text-frame-text">{COUNTS_INTRO}</p>
        </Reveal>
        <div className="band-split">
          <div className="site-container">
            <Legend />
          </div>
        </div>
        <div className="site-section bg-frame-deep pt-12">
          <Reveal className="site-container">
            <p className="type-body max-w-3xl text-frame-text-muted">{SITE.privacy}</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
