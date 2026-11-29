import type { ReactNode } from "react";

/** The top of every page below the home page: its name, and one opening paragraph when it has one. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="site-container pt-14 lg:pt-20">
      <h1 className="type-title animate-rise max-w-4xl">{title}</h1>
      {children ? (
        <div className="type-lede animate-rise mt-6 max-w-3xl space-y-4 text-frame-text [animation-delay:120ms]">{children}</div>
      ) : null}
    </header>
  );
}
