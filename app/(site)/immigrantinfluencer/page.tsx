import type { Metadata } from "next";
import { StoryVideos } from "@/components/site/influencer/StoryVideos";
import { YourStory } from "@/components/site/influencer/YourStory";
import { PageHeader } from "@/components/site/PageHeader";
import { Reveal } from "@/components/site/Reveal";
import { Runs } from "@/components/site/Runs";
import { SERIES, STORIES } from "@/lib/site/influencer";
import { videoUploadsReady } from "@/lib/site/videos/storage";

export const metadata: Metadata = {
  title: SERIES.title,
  description: SERIES.lede,
};

export default function InfluencerPage() {
  return (
    <>
      <PageHeader title={SERIES.title}>
        <p>{SERIES.lede}</p>
      </PageHeader>
      <section className="band-split mt-14">
        <div className="site-container">
          <h2 className="sr-only">Highlight videos</h2>
          <StoryVideos stories={STORIES} />
        </div>
      </section>
      <section className="site-section bg-frame-deep">
        <Reveal className="site-container grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <h2 className="type-title">{SERIES.aboutHeading}</h2>
          <div className="type-body max-w-3xl space-y-5 text-frame-text">
            {SERIES.about.map((runs) => (
              <p key={runs[0].text}>
                <Runs runs={runs} />
              </p>
            ))}
          </div>
        </Reveal>
      </section>
      <YourStory uploadsReady={videoUploadsReady()} />
    </>
  );
}
