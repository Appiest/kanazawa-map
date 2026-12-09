"use client";

import type { ReactNode } from "react";
import { CircleNotchIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { MarkerGlyph } from "@/components/ui/MarkerGlyph";
import type { SignupState } from "./useSignup";

/**
 * A sheet of paper set into the navy, with the punched hole every tag on the
 * map carries. `hung` ties a string through the hole, up and out of the top
 * of the section, to whatever sits above.
 */
export function FormSheet({ children, hung = false }: { children: ReactNode; hung?: boolean }) {
  return (
    <div className="relative rounded-sheet bg-bg-surface p-6 text-text-body shadow-2xl sm:p-9">
      {hung ? <span className="sheet-string thread absolute left-1/2 hidden -translate-x-1/2 text-accent lg:block" aria-hidden /> : null}
      <span className="relative mx-auto mb-6 block size-3 rounded-full bg-frame" aria-hidden />
      {children}
    </div>
  );
}

export type PersonText = { firstName: string; lastName: string; email: string };

type PersonProps = { text: PersonText; change: (key: keyof PersonText) => (value: string) => void };

export function PersonFields({ text, change }: PersonProps) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First name" value={text.firstName} onChange={change("firstName")} required maxLength={80} autoComplete="given-name" />
        <Field label="Last name" value={text.lastName} onChange={change("lastName")} required maxLength={80} autoComplete="family-name" />
      </div>
      <Field
        label="Email"
        value={text.email}
        onChange={change("email")}
        required
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="name@example.com"
        maxLength={254}
      />
    </>
  );
}

/** Out of sight and out of the tab order. A person leaves it empty; a script that fills every field does not. */
export function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="sr-only" aria-hidden>
      <label>
        Website
        <input tabIndex={-1} autoComplete="off" value={value} onChange={(event) => onChange(event.target.value)} />
      </label>
    </div>
  );
}

export function SubmitRow({ state, label }: { state: SignupState; label: string }) {
  const sending = state.status === "sending";
  return (
    <div className="space-y-3">
      {state.status === "failed" ? (
        <p role="alert" className="text-sm text-clay-700">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" variant="sitePrimary" disabled={sending} className="w-full sm:w-auto">
        {sending ? <CircleNotchIcon size={18} className="animate-spin" aria-hidden /> : null}
        {label}
      </Button>
    </div>
  );
}

/** The form is replaced by a tag going into the ground: the person is now counted. */
export function SentNotice({ firstName, email }: { firstName: string; email: string }) {
  return (
    <div role="status" className="py-8 text-center">
      <MarkerGlyph kind="person" height={64} className="mx-auto animate-plant" />
      <p className="type-subheading mt-5 text-text-primary">Thank you, {firstName.trim()}</p>
      <p className="mt-2 text-base text-text-body">We have your details and will write to {email.trim()}.</p>
    </div>
  );
}
