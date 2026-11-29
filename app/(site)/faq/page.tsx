import type { Metadata } from "next";
import { QuestionList } from "@/components/site/faq/QuestionList";
import { PageHeader } from "@/components/site/PageHeader";
import { Reveal } from "@/components/site/Reveal";
import { TagMark } from "@/components/site/TagMark";
import { QUESTIONS } from "@/lib/site/faq";
import { CONTACT_EMAIL } from "@/lib/site/links";

export const metadata: Metadata = {
  title: "FAQ",
  description: "What Nikkei Nexus does, who it is for, and how it works with the organizations already serving the community.",
};

function StillAsking() {
  return (
    <div className="flex items-start gap-4 lg:sticky lg:top-28 lg:self-start">
      <TagMark height={34} className="mt-1 text-accent-on-frame" />
      <p className="type-body max-w-xs text-frame-text">
        Still have questions? We would love to hear from you at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-link hover:text-glow">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </div>
  );
}

export default function FaqPage() {
  return (
    <>
      <PageHeader title="Frequently asked questions" />
      <section className="site-section pt-12">
        <div className="site-container grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
          <Reveal>
            <QuestionList questions={QUESTIONS} />
          </Reveal>
          <StillAsking />
        </div>
      </section>
    </>
  );
}
