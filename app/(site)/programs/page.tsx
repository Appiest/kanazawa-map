import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/PageHeader";
import { FeaturedProgram } from "@/components/site/programs/FeaturedProgram";
import { ProgramRow } from "@/components/site/programs/ProgramRow";
import { GET_INVOLVED } from "@/lib/site/links";
import { PROGRAMS, PROGRAMS_INTRO } from "@/lib/site/programs";

export const metadata: Metadata = {
  title: "Programs",
  description: PROGRAMS_INTRO.need,
};

export default function ProgramsPage() {
  const { invitation } = PROGRAMS_INTRO;

  return (
    <>
      <PageHeader title="Nikkei Nexus programs">
        <p>{PROGRAMS_INTRO.need}</p>
        <p>
          {invitation.before}
          <Link href={GET_INVOLVED.href} className="text-link text-glow">
            {invitation.link}
          </Link>
          {invitation.after}
        </p>
      </PageHeader>
      <div className="site-container mt-14 lg:mt-20 lg:pb-10">
        {PROGRAMS.map((program) => (
          <ProgramRow key={program.name} program={program} />
        ))}
      </div>
      <FeaturedProgram />
    </>
  );
}
