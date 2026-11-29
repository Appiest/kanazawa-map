import { GetInvolvedForm } from "@/components/site/forms/GetInvolvedForm";
import { Reveal } from "@/components/site/Reveal";
import { GET_INVOLVED_COPY } from "@/lib/site/home";
import { CONTACT_EMAIL } from "@/lib/site/links";

/** The form hangs by a string from the map above it: the sheet is one more tag. */
export function GetInvolved() {
  return (
    <section id="get-involved" className="site-section relative bg-frame-deep pt-10">
      <div className="site-container relative grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Reveal className="lg:sticky lg:top-28 lg:self-start lg:pt-10">
          <h2 className="type-title">{GET_INVOLVED_COPY.heading}</h2>
          <p className="type-lede mt-5 max-w-md text-frame-text">{GET_INVOLVED_COPY.pitch}</p>
          <p className="type-note mt-8 text-frame-text-muted">
            Or write to us at{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-link text-frame-text hover:text-glow">
              {CONTACT_EMAIL}
            </a>
          </p>
        </Reveal>
        <GetInvolvedForm />
      </div>
    </section>
  );
}
