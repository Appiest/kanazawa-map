import Image from "next/image";
import dinner from "@/assets/site/founding-dinner.webp";
import { Reveal } from "@/components/site/Reveal";
import { Runs } from "@/components/site/Runs";
import { WHY_NOW } from "@/lib/site/home";

/** The people stand in front of the question, the way the photos stand in front of the name at the top of the page. */
function Founders() {
  return (
    <div className="relative">
      <h2 className="type-hero text-center text-frame-text">Why now?</h2>
      <Image
        src={dinner}
        alt={WHY_NOW.photoAlt}
        sizes="(min-width: 1280px) 1150px, 92vw"
        className="relative mx-auto -mt-[8vw] h-auto w-full max-w-6xl mask-r-from-90% mask-b-from-70% mask-b-to-98% lg:-mt-28"
      />
    </div>
  );
}

function Figures() {
  return (
    <dl className="grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-1">
      {WHY_NOW.figures.map((figure) => (
        <div key={figure.value}>
          <dt className="type-title tabular text-frame-text">{figure.value}</dt>
          <dd className="type-note mt-1 max-w-56 text-frame-text-muted">{figure.meaning}</dd>
        </div>
      ))}
    </dl>
  );
}

export function WhyNow() {
  return (
    <section className="site-section overflow-x-clip pt-6">
      <div className="site-container">
        <Founders />
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[auto_minmax(0,1fr)]">
          <Reveal>
            <Figures />
          </Reveal>
          <Reveal stagger className="type-body max-w-3xl space-y-6 text-frame-text">
            {WHY_NOW.paragraphs.map((runs) => (
              <p key={runs[0].text}>
                <Runs runs={runs} />
              </p>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
