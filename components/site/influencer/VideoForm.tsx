"use client";

import { useCallback, useState } from "react";
import { CircleNotchIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { Turnstile, TURNSTILE_SITE_KEY } from "@/components/auth/Turnstile";
import { Honeypot, PersonFields } from "@/components/site/forms/parts";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { MarkerGlyph } from "@/components/ui/MarkerGlyph";
import { YOUR_STORY } from "@/lib/site/influencer";
import { useVideoUpload, type UploadState } from "./useVideoUpload";
import { VideoPicker, megabytes, problemWith } from "./VideoPicker";

const EMPTY = { firstName: "", lastName: "", email: "", handle: "", website: "" };

/** How far along the upload is, as a bar and as words a screen reader hears at each tenth. */
function Progress({ sent, total }: { sent: number; total: number }) {
  const share = total > 0 ? Math.min(1, sent / total) : 0;
  const tenth = Math.floor(share * 10) * 10;
  return (
    <div className="space-y-3 py-4">
      <div className="flex items-baseline justify-between gap-4">
        <p className="type-subheading text-text-primary">Sending your video</p>
        <p className="tabular text-sm text-text-secondary">
          {megabytes(sent)} of {megabytes(total)}
        </p>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-bg-sunken" aria-hidden>
        <div className="h-full rounded-full bg-person transition-[width] duration-300 ease-out" style={{ width: `${share * 100}%` }} />
      </div>
      <p className="text-sm text-text-secondary">Keep this page open until it finishes.</p>
      <p role="status" className="sr-only">
        {tenth}% sent
      </p>
    </div>
  );
}

function Received({ firstName, email }: { firstName: string; email: string }) {
  return (
    <div role="status" className="py-8 text-center">
      <MarkerGlyph kind="person" height={64} className="mx-auto animate-plant" />
      <p className="type-subheading mt-5 text-text-primary">Thank you, {firstName.trim()}</p>
      <p className="mx-auto mt-2 max-w-sm text-base text-text-body">
        Your video is with us. We will write to {email.trim()} before we share it.
      </p>
    </div>
  );
}

function SendRow({ state, waiting }: { state: UploadState; waiting: boolean }) {
  return (
    <div className="space-y-3">
      {state.status === "failed" ? (
        <p role="alert" className="text-sm text-clay-700">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" variant="sitePrimary" disabled={waiting} className="w-full sm:w-auto">
        {waiting ? <CircleNotchIcon size={18} className="animate-spin" aria-hidden /> : <UploadSimpleIcon size={18} weight="bold" aria-hidden />}
        Send my video
      </Button>
    </div>
  );
}

/** The video goes straight from this form to the foundation's storage; nobody has to attach it to an email. */
export function VideoForm() {
  const { state, send } = useVideoUpload();
  const [text, setText] = useState(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const onToken = useCallback((token: string | null) => setCaptchaToken(token), []);
  const change = (key: keyof typeof EMPTY) => (value: string) => setText((current) => ({ ...current, [key]: value }));
  const fileProblem = file ? problemWith(file) : null;

  if (state.status === "sent") return <Received firstName={text.firstName} email={text.email} />;
  if (state.status === "uploading") return <Progress sent={state.sent} total={state.total} />;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!file || fileProblem) return;
    void send(file, { ...text, consent, captchaToken });
    // A robot-check token works once; a failed send brings the form back for a fresh one.
    setCaptchaToken(null);
  };

  return (
    <form className="space-y-5" onSubmit={submit}>
      <VideoPicker file={file} onChoose={setFile} error={fileProblem} />
      <PersonFields text={text} change={change} />
      <Field
        label="Handle to tag (optional)"
        hint="For example @yourname on Instagram or TikTok."
        value={text.handle}
        onChange={change("handle")}
        maxLength={80}
        autoComplete="off"
      />
      <Checkbox label="You may post and share my video" detail={YOUR_STORY.agreement} checked={consent} onChange={setConsent} required />
      <Turnstile onToken={onToken} round={0} />
      <Honeypot value={text.website} onChange={change("website")} />
      <SendRow state={state} waiting={Boolean(TURNSTILE_SITE_KEY) && !captchaToken} />
    </form>
  );
}
