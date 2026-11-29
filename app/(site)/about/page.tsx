import type { Metadata } from "next";
import { MemberCard } from "@/components/site/board/MemberCard";
import { PageHeader } from "@/components/site/PageHeader";
import { RevealList } from "@/components/site/Reveal";
import { BOARD, BOARD_MESSAGE } from "@/lib/site/board";

export const metadata: Metadata = {
  title: "The board",
  description: BOARD_MESSAGE.paragraphs[0],
};

export default function BoardPage() {
  const [opening, ...rest] = BOARD_MESSAGE.paragraphs;

  return (
    <>
      <PageHeader title="Our founding board">
        <p>
          <strong className="font-semibold text-glow">{BOARD_MESSAGE.from}</strong> {opening}
        </p>
        {rest.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </PageHeader>
      <section className="site-section overflow-x-clip pt-14">
        <RevealList className="site-container grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {BOARD.map((member) => (
            <MemberCard key={member.name} member={member} />
          ))}
        </RevealList>
      </section>
    </>
  );
}
