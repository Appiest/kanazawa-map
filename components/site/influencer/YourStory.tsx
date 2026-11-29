import { EnvelopeSimpleIcon } from "@phosphor-icons/react/ssr";
import { Reveal } from "@/components/site/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { YOUR_STORY } from "@/lib/site/influencer";
import { CONTACT_EMAIL } from "@/lib/site/links";

function Steps() {
  return (
    <div className="rounded-sheet bg-bg-surface p-6 text-text-body shadow-2xl sm:p-9">
      <span className="mx-auto mb-6 block size-3 rounded-full bg-frame" aria-hidden />
      <h3 className="type-heading text-text-primary">{YOUR_STORY.stepsHeading}</h3>
      <p className="type-body mt-5">{YOUR_STORY.record}</p>
      <ul className="type-body mt-4 list-disc space-y-1.5 pl-5 marker:text-accent">
        {YOUR_STORY.prompts.map((prompt) => (
          <li key={prompt}>{prompt}</li>
        ))}
      </ul>
      <p className="type-body mt-5">
        {YOUR_STORY.send.before}
        <a href={YOUR_STORY.mailto} className="text-link font-medium text-text-primary">
          {CONTACT_EMAIL}
        </a>
        {YOUR_STORY.send.after}
      </p>
      <ButtonLink href={YOUR_STORY.mailto} variant="brand" className="mt-7">
        <EnvelopeSimpleIcon size={18} aria-hidden />
        Email your video
      </ButtonLink>
      <p className="type-note mt-5 text-text-secondary">{YOUR_STORY.agreement}</p>
    </div>
  );
}

export function YourStory() {
  return (
    <section className="site-section relative">
      <div className="grain" aria-hidden />
      <div className="site-container relative grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="type-title">{YOUR_STORY.heading}</h2>
          <div className="type-lede mt-6 max-w-md space-y-4 text-frame-text">
            {YOUR_STORY.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
        <Reveal delayMs={120}>
          <Steps />
        </Reveal>
      </div>
    </section>
  );
}
