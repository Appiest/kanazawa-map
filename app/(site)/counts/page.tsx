import type { Metadata } from "next";
import { ArrowRightIcon, MapPinIcon } from "@phosphor-icons/react/ssr";
import { ActionLink } from "@/components/site/ActionLink";
import { LiveMap } from "@/components/site/counts/LiveMap";
import { PeopleCount } from "@/components/site/counts/PeopleCount";
import { Reveal } from "@/components/site/Reveal";
import { MarkerGlyph } from "@/components/ui/MarkerGlyph";
import { APP_NAME } from "@/lib/config";
import { SITE } from "@/lib/content";
import { countsPath } from "@/lib/paths";
import { listAnchorPlaces } from "@/lib/pins/repository";
import { COUNTS_INTRO, COUNTS_LEGEND } from "@/lib/site/counts";
import { peopleOnMap } from "@/lib/site/people";

export const metadata: Metadata = {
  title: APP_NAME,
  description: SITE.tagline,
};

export const revalidate = 300;

/** What each mark on the map means, laid out the way a printed map explains itself in a corner. */
function Legend() {
  return (
    <dl className="grid gap-x-10 gap-y-8 rounded-sheet bg-bg-surface p-6 text-text-body shadow-2xl sm:p-9 lg:grid-cols-3">
      {COUNTS_LEGEND.map((entry) => (
        <div key={entry.title}>
          <div className="flex h-14 items-end gap-2">
            {entry.markers.map((kind) => (
              <MarkerGlyph key={kind} kind={kind} height={52} />
            ))}
          </div>
          <dt className="type-subheading mt-4 text-text-primary">{entry.title}</dt>
          <dd className="mt-1.5 text-base text-text-body">{entry.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

function MapActions() {
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <ActionLink href={`${countsPath("/map")}?signin=1`}>
        <MapPinIcon size={18} weight="fill" aria-hidden />
        Put yourself on the map
      </ActionLink>
      <ActionLink href={countsPath("/map")} variant="onFrameQuiet">
        Open the full map
        <ArrowRightIcon size={18} aria-hidden />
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
      <section className="site-section">
        <div className="site-container space-y-12">
          <Reveal>
            <p className="type-lede max-w-3xl text-frame-text">{COUNTS_INTRO}</p>
          </Reveal>
          <Reveal>
            <Legend />
          </Reveal>
          <Reveal>
            <p className="type-body max-w-3xl text-frame-text-muted">{SITE.privacy}</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
