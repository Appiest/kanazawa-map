import type { Run } from "@/lib/site/home";

/** A paragraph whose marked phrases carry the brand's light. */
export function Runs({ runs }: { runs: Run[] }) {
  return (
    <>
      {runs.map((run) =>
        run.mark ? (
          <strong key={run.text} className="font-semibold text-glow">
            {run.text}
          </strong>
        ) : (
          run.text
        ),
      )}
    </>
  );
}
