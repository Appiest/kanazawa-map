import { PlusIcon } from "@phosphor-icons/react/ssr";
import { Runs } from "@/components/site/Runs";
import type { Question } from "@/lib/site/faq";

/**
 * A native disclosure, so it opens with the keyboard and is announced as
 * expanded or collapsed without any script. The shared `name` lets one answer
 * be open at a time.
 */
function QuestionItem({ item, open }: { item: Question; open: boolean }) {
  return (
    <details name="faq" open={open} className="faq-item group border-b border-frame-line">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
        <h2 className="type-subheading text-frame-text transition-colors duration-150 ease-press group-open:text-glow">{item.question}</h2>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-frame-raised text-frame-text transition-[rotate] duration-300 ease-settle group-open:rotate-45">
          <PlusIcon size={18} weight="bold" aria-hidden />
        </span>
      </summary>
      <div className="type-body max-w-3xl space-y-4 pr-12 pb-8 text-frame-text">
        {item.answer.map((runs) => (
          <p key={runs[0].text}>
            <Runs runs={runs} />
          </p>
        ))}
      </div>
    </details>
  );
}

export function QuestionList({ questions }: { questions: Question[] }) {
  return (
    <div className="border-t border-frame-line">
      {questions.map((item, index) => (
        <QuestionItem key={item.question} item={item} open={index === 0} />
      ))}
    </div>
  );
}
