"use client";

import { useState } from "react";
import { CalendarBlankIcon, CheckIcon, MapPinIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import type { PendingEvent as Pending } from "@/lib/gatherings/review";

export type ReviewAction = { action: "review"; seq: number; approve: boolean; note: string | null };

const WHEN: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" };

function Facts({ event }: { event: Pending }) {
  return (
    <dl className="mt-2 space-y-1 text-[0.9375rem] text-text-body">
      <div className="flex items-start gap-2">
        <dt>
          <CalendarBlankIcon size={18} className="mt-0.5 text-text-secondary" aria-label="When" />
        </dt>
        <dd>{new Date(event.startsAt).toLocaleString(undefined, WHEN)}</dd>
      </div>
      <div className="flex items-start gap-2">
        <dt>
          <MapPinIcon size={18} className="mt-0.5 text-text-secondary" aria-label="Where" />
        </dt>
        <dd>
          <a
            href={`https://www.openstreetmap.org/?mlat=${event.lat}&mlon=${event.lng}#map=17/${event.lat}/${event.lng}`}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-paper-400 underline-offset-2 hover:decoration-paper-700"
          >
            {event.place}
          </a>
        </dd>
      </div>
    </dl>
  );
}

function TurnDown({ onConfirm, onCancel, busy }: { onConfirm: (note: string) => void; onCancel: () => void; busy: boolean }) {
  const [note, setNote] = useState("");
  return (
    <form
      className="mt-4 space-y-3 rounded-control bg-bg-sunken p-3"
      onSubmit={(event) => {
        event.preventDefault();
        onConfirm(note);
      }}
    >
      <Field
        label="Note to the poster"
        value={note}
        onChange={setNote}
        hint="Optional. It goes in the email that tells them."
        maxLength={500}
        multiline
        autoFocus
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={busy}>
          Turn it down and email them
        </Button>
        <Button variant="quiet" onClick={onCancel}>
          Keep it waiting
        </Button>
      </div>
    </form>
  );
}

/** One event waiting for Nikkei Nexus. Approving is one tap; turning it down asks for an optional note first. */
export function PendingEvent({ event, onAct, busy }: { event: Pending; onAct: (action: ReviewAction) => void; busy: boolean }) {
  const [refusing, setRefusing] = useState(false);
  const decide = (approve: boolean, note: string | null) => onAct({ action: "review", seq: event.seq, approve, note });

  return (
    <li className="rounded-sheet bg-bg-surface p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-text-primary">{event.title}</h3>
      <Facts event={event} />
      {event.note ? <p className="mt-3 text-[0.9375rem] leading-relaxed text-text-body">{event.note}</p> : null}
      <p className="mt-3 text-sm text-text-secondary">
        Posted by {event.postedBy ?? "someone without a tag"} on {new Date(event.postedAt).toLocaleDateString()}
      </p>
      {refusing ? (
        <TurnDown busy={busy} onCancel={() => setRefusing(false)} onConfirm={(note) => decide(false, note.trim() || null)} />
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => decide(true, null)} disabled={busy}>
            <CheckIcon size={16} weight="bold" aria-hidden />
            Approve and email them
          </Button>
          <Button variant="quiet" onClick={() => setRefusing(true)} disabled={busy}>
            <XIcon size={16} aria-hidden />
            Turn down
          </Button>
        </div>
      )}
    </li>
  );
}
