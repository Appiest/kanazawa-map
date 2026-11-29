"use client";

import { useState } from "react";
import { FormSheet, Honeypot, PersonFields, SentNotice, SubmitRow } from "./parts";
import { useSignup } from "./useSignup";

const EMPTY = { firstName: "", lastName: "", email: "", website: "" };

export function StayInTouchForm() {
  const { state, send } = useSignup();
  const [text, setText] = useState(EMPTY);
  const change = (key: keyof typeof EMPTY) => (value: string) => setText((current) => ({ ...current, [key]: value }));

  if (state.status === "sent") {
    return (
      <FormSheet>
        <SentNotice firstName={text.firstName} email={text.email} />
      </FormSheet>
    );
  }

  return (
    <FormSheet>
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void send({ form: "stay_in_touch", ...text });
        }}
      >
        <PersonFields text={text} change={change} />
        <Honeypot value={text.website} onChange={change("website")} />
        <SubmitRow state={state} label="Keep me posted" />
      </form>
    </FormSheet>
  );
}
