import Image from "next/image";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { ActionLink } from "@/components/site/ActionLink";
import { Reveal } from "@/components/site/Reveal";
import { STORIES } from "@/lib/site/influencer";
import { FEATURED_PROGRAM } from "@/lib/site/programs";

/** How far each video still leans, in the order they are laid down. */
const LEAN = ["-rotate-6", "rotate-2", "-rotate-2", "rotate-6"];

/**
 * Four stills from the series, laid over each other like the photos at the
 * top of the home page. On a wide screen they reach up past the top of this
 * band, into the list of programs above it.
 */
function Stills() {
  return (
    <div className="flex justify-center pl-8 lg:-mt-[calc(var(--section-pad)+3.5rem)]" aria-hidden>
      {STORIES.map((story, index) => (
        <Image
          key={story.id}
          src={story.poster}
          alt=""
          sizes="180px"
          className={`-ml-8 h-auto w-1/4 max-w-52 rounded-tag shadow-xl outline-1 -outline-offset-1 outline-black/10 transition-[rotate,translate] duration-300 ease-settle hover:z-10 hover:-translate-y-2 hover:rotate-0 ${LEAN[index]}`}
        />
      ))}
    </div>
  );
}

export function FeaturedProgram() {
  return (
    <section className="site-section bg-frame-deep">
      <Reveal className="site-container grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
        <div>
          <h2 className="type-title">{FEATURED_PROGRAM.name}</h2>
          <p className="type-lede mt-5 max-w-xl text-frame-text">{FEATURED_PROGRAM.summary}</p>
          <ActionLink href={FEATURED_PROGRAM.href} className="mt-8">
            Watch the stories
            <ArrowRightIcon size={18} weight="bold" aria-hidden />
          </ActionLink>
        </div>
        <Stills />
      </Reveal>
    </section>
  );
}
