import type { Metadata } from "next";
import { CountsSection } from "@/components/site/home/CountsSection";
import { GetInvolved } from "@/components/site/home/GetInvolved";
import { Hero } from "@/components/site/home/Hero";
import { JoinIn } from "@/components/site/home/JoinIn";
import { WhyNow } from "@/components/site/home/WhyNow";
import { HERO } from "@/lib/site/home";
import { ORGANIZATION } from "@/lib/site/links";
import { peopleOnMap } from "@/lib/site/people";
import { listAnchorPlaces } from "@/lib/pins/repository";

export const metadata: Metadata = {
  title: { absolute: `${ORGANIZATION}: ${HERO.rooted} ${HERO.built}` },
  description: HERO.vision,
};

/** The count of people on the map is read again every five minutes. */
export const revalidate = 300;

export default async function HomePage() {
  const people = await peopleOnMap();

  return (
    <>
      <Hero />
      <JoinIn />
      <WhyNow />
      <CountsSection anchors={listAnchorPlaces()} people={people} />
      <GetInvolved />
    </>
  );
}
