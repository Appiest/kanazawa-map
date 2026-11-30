import { FormSheet } from "@/components/site/forms/parts";
import { CopyEmail } from "@/components/site/CopyEmail";
import { Reveal } from "@/components/site/Reveal";
import { YOUR_STORY } from "@/lib/site/influencer";
import { VideoForm } from "./VideoForm";

/** Until the video bucket is set up, the video goes by email, with the address ready to copy. */
function EmailInstead() {
  return (
    <div className="space-y-2">
      <p className="type-body">{YOUR_STORY.emailInstead}</p>
      <CopyEmail tone="paper" subject={YOUR_STORY.emailSubject} />
    </div>
  );
}

/** The sheet hangs by a string from the edge of the band above it. */
function Steps({ uploadsReady }: { uploadsReady: boolean }) {
  return (
    <FormSheet hung>
      <h3 className="type-heading text-text-primary">{YOUR_STORY.stepsHeading}</h3>
      <p className="type-body mt-5">{YOUR_STORY.record}</p>
      <ul className="type-body mt-4 list-disc space-y-1.5 pl-5 marker:text-accent">
        {YOUR_STORY.prompts.map((prompt) => (
          <li key={prompt}>{prompt}</li>
        ))}
      </ul>
      <div className="mt-8 border-t-(length:--rule) border-separator pt-7">
        {uploadsReady ? <VideoForm /> : <EmailInstead />}
      </div>
      <p className="type-note mt-6 text-text-secondary">{YOUR_STORY.hashtags}</p>
    </FormSheet>
  );
}

export function YourStory({ uploadsReady }: { uploadsReady: boolean }) {
  return (
    <section className="site-section relative pt-10">
      <div className="site-container relative grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Reveal className="lg:sticky lg:top-28 lg:self-start lg:pt-10">
          <h2 className="type-title">{YOUR_STORY.heading}</h2>
          <div className="type-lede mt-6 max-w-md space-y-4 text-frame-text">
            {YOUR_STORY.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
        <Steps uploadsReady={uploadsReady} />
      </div>
    </section>
  );
}
