import type { Metadata } from "next";
import { StayInTouchForm } from "@/components/site/forms/StayInTouchForm";

const NOTICE =
  "Nikkei Nexus will email you with details on how to support the organization once we receive our 501(c)(3) " +
  "tax-exempt nonprofit status.";

const THANKS =
  "We appreciate your interest in supporting Nikkei Nexus! Please fill out the form so we can contact you " +
  "with more details on how to support the organization.";

export const metadata: Metadata = {
  title: "Support us",
  description: NOTICE,
};

export default function SupportPage() {
  return (
    <section className="site-section relative pt-14 lg:pt-20">
      <div className="grain" aria-hidden />
      <div className="site-container relative grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="animate-rise">
          <h1 className="type-title">Stay in touch</h1>
          <p className="type-lede mt-6 max-w-xl text-frame-text">{NOTICE}</p>
          <p className="type-body mt-5 max-w-xl text-frame-text-muted">{THANKS}</p>
        </div>
        <div className="animate-rise [animation-delay:120ms]">
          <StayInTouchForm />
        </div>
      </div>
    </section>
  );
}
