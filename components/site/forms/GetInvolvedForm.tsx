"use client";

import Link from "next/link";
import { useState } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { ORGANIZATION } from "@/lib/site/links";
import { MESSAGE_WORD_LIMIT, PROGRAM_AREAS, wordCount, type ProgramAreaId } from "@/lib/site/signups/schema";
import { FormSheet, Honeypot, PersonFields, SentNotice, SubmitRow } from "./parts";
import { useSignup } from "./useSignup";

const EMPTY = { firstName: "", lastName: "", email: "", location: "", message: "", website: "" };

type Areas = { selected: ProgramAreaId[]; onChange: (areas: ProgramAreaId[]) => void };

function AreaPicker({ selected, onChange }: Areas) {
  const toggle = (id: ProgramAreaId) => (checked: boolean) =>
    onChange(checked ? [...selected, id] : selected.filter((area) => area !== id));

  return (
    <fieldset>
      <legend className="text-sm font-medium text-text-primary">Program area</legend>
      <p className="mt-1 text-sm text-text-secondary">
        <Link href="/programs" className="text-link text-text-primary">
          Read what each program does
        </Link>
      </p>
      <div className="mt-2 grid gap-x-3 sm:grid-cols-2">
        {PROGRAM_AREAS.map((area) => (
          <Checkbox key={area.id} label={area.label} checked={selected.includes(area.id)} onChange={toggle(area.id)} />
        ))}
      </div>
    </fieldset>
  );
}

function messageError(message: string): string | undefined {
  const words = wordCount(message);
  return words > MESSAGE_WORD_LIMIT ? `Shorten this to ${MESSAGE_WORD_LIMIT} words. It has ${words}.` : undefined;
}

export function GetInvolvedForm() {
  const { state, send } = useSignup();
  const [text, setText] = useState(EMPTY);
  const [areas, setAreas] = useState<ProgramAreaId[]>([]);
  const [wantsUpdates, setWantsUpdates] = useState(false);
  const change = (key: keyof typeof EMPTY) => (value: string) => setText((current) => ({ ...current, [key]: value }));
  const tooLong = messageError(text.message);

  if (state.status === "sent") {
    return (
      <FormSheet hung>
        <SentNotice firstName={text.firstName} email={text.email} />
      </FormSheet>
    );
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (tooLong) return;
    void send({ form: "get_involved", ...text, programAreas: areas, wantsUpdates });
  };

  return (
    <FormSheet hung>
      <form className="space-y-5" onSubmit={submit}>
        <PersonFields text={text} change={change} />
        <Field
          label="City or state"
          value={text.location}
          onChange={change("location")}
          placeholder="Los Angeles, CA"
          maxLength={120}
          autoComplete="address-level2"
        />
        <AreaPicker selected={areas} onChange={setAreas} />
        <Field
          label="How would you like to help?"
          value={text.message}
          onChange={change("message")}
          multiline
          rows={5}
          hint={`Tell us your interests and what you would like to see, in up to ${MESSAGE_WORD_LIMIT} words.`}
          error={tooLong}
        />
        <Checkbox
          label={`Send me news from ${ORGANIZATION}`}
          detail="Other activities, events and fundraising, by email."
          checked={wantsUpdates}
          onChange={setWantsUpdates}
        />
        <Honeypot value={text.website} onChange={change("website")} />
        <SubmitRow state={state} label="Sign up" />
      </form>
    </FormSheet>
  );
}
