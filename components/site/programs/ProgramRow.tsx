import { Reveal } from "@/components/site/Reveal";
import type { PROGRAMS } from "@/lib/site/programs";
import { ProverbFigure } from "./ProverbFigure";

type Program = (typeof PROGRAMS)[number];

function Proverb({ program }: { program: Program }) {
  return (
    <figure className="flex items-center gap-6 lg:order-first lg:flex-col lg:items-start lg:gap-5">
      <ProverbFigure name={program.figure} className="size-28 shrink-0 text-accent-on-frame sm:size-36 lg:size-52" />
      <figcaption className="max-w-xs">
        <p className="font-display text-xl text-frame-text">{program.proverb.saying}</p>
        <p className="type-note mt-2 text-frame-text-muted">{program.proverb.meaning}</p>
      </figcaption>
    </figure>
  );
}

export function ProgramRow({ program }: { program: Program }) {
  return (
    <Reveal>
      <article className="grid gap-x-16 gap-y-8 border-t border-frame-line py-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:py-16">
        <div>
          <h2 className="type-heading">{program.name}</h2>
          <dl className="type-body mt-6 grid gap-x-8 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-y-5">
            <dt className="font-semibold text-accent-on-frame">What</dt>
            <dd className="mb-4 text-frame-text sm:mb-0">{program.what}</dd>
            <dt className="font-semibold text-accent-on-frame">Who</dt>
            <dd className="text-frame-text">{program.who}</dd>
          </dl>
        </div>
        <Proverb program={program} />
      </article>
    </Reveal>
  );
}
