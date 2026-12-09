"use client";

import { useCallback, useEffect, useState } from "react";
import { ProhibitIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { SignInForm } from "@/components/landing/SignInForm";
import type { PendingEvent as Pending } from "@/lib/gatherings/review";
import type { OpenReport } from "@/lib/moderation/repository";
import { authorizedFetch, jsonBody, readFailure } from "@/lib/http/client";
import { countsPath } from "@/lib/paths";
import { useSession } from "@/lib/supabase/useSession";
import { PendingEvent, type ReviewAction } from "./PendingEvent";

type Queue = { reports: OpenReport[]; events: Pending[] };

type State = { status: "checking" } | { status: "denied" } | ({ status: "ready" } & Queue);

type Action = { action: "dismiss"; reportId: string } | { action: "remove"; seq: number; ban: boolean } | ReviewAction;

async function loadQueue(): Promise<State> {
  const response = await authorizedFetch("/moderation/reports");
  if (!response?.ok) return { status: "denied" };
  return { status: "ready", ...((await response.json()) as Queue) };
}

async function act(action: Action): Promise<string | null> {
  const response = await authorizedFetch("/moderation/reports", jsonBody(action, { method: "POST" }));
  if (response?.ok) return null;
  return (await readFailure(response, "That did not go through. Try again.")).message;
}

type Act = (action: Action) => void;

function RemoveButtons({ seq, onAct, busy }: { seq: number; onAct: Act; busy: boolean }) {
  return (
    <>
      <Button onClick={() => onAct({ action: "remove", seq, ban: false })} disabled={busy}>
        Remove this pin
      </Button>
      <Button variant="quiet" onClick={() => onAct({ action: "remove", seq, ban: true })} disabled={busy}>
        <ProhibitIcon size={16} aria-hidden className="text-clay-500" />
        Remove and ban
      </Button>
    </>
  );
}

function ReportedPin({ pin }: { pin: OpenReport["pin"] }) {
  if (!pin) return <h2 className="mt-1 text-lg font-semibold text-text-secondary">This pin is already gone</h2>;
  return (
    <>
      <h2 className="mt-1 text-lg font-semibold text-text-primary">
        {pin.displayName}, {pin.neighborhood}
      </h2>
      {pin.note ? <p className="mt-1 text-[0.9375rem] leading-relaxed text-text-body">{pin.note}</p> : null}
    </>
  );
}

function Report({ report, onAct, busy }: { report: OpenReport; onAct: Act; busy: boolean }) {
  return (
    <li className="rounded-sheet bg-bg-surface p-5 shadow-sm">
      <p className="text-sm text-text-secondary">Reported {new Date(report.createdAt).toLocaleDateString()}</p>
      <ReportedPin pin={report.pin} />
      <p className="mt-3 border-t border-separator pt-3 text-[0.9375rem] leading-relaxed text-text-body">
        {report.reason}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {report.pin ? <RemoveButtons seq={report.pin.seq} onAct={onAct} busy={busy} /> : null}
        <Button variant="quiet" onClick={() => onAct({ action: "dismiss", reportId: report.id })} disabled={busy}>
          Leave it up
        </Button>
      </div>
    </li>
  );
}

function Events({ events, onAct, busy }: { events: Pending[]; onAct: Act; busy: boolean }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-text-primary">Events to review</h2>
      {events.length === 0 ? (
        <p className="mt-2 text-[0.9375rem] text-text-secondary">No events are waiting.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {events.map((event) => (
            <PendingEvent key={event.seq} event={event} busy={busy} onAct={onAct} />
          ))}
        </ul>
      )}
    </section>
  );
}

function Reports({ reports, onAct, busy }: { reports: OpenReport[]; onAct: Act; busy: boolean }) {
  return (
    <section className="mt-12">
      <h2 className="text-lg font-semibold text-text-primary">Reported pins</h2>
      {reports.length === 0 ? (
        <p className="mt-2 text-[0.9375rem] text-text-secondary">Nobody has reported a pin.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {reports.map((report) => (
            <Report key={report.id} report={report} busy={busy} onAct={onAct} />
          ))}
        </ul>
      )}
    </section>
  );
}

function useQueue(token: string | null) {
  const [state, setState] = useState<State>({ status: "checking" });
  const refresh = useCallback(() => {
    loadQueue().then(setState, () => setState({ status: "denied" }));
  }, []);

  useEffect(() => {
    if (!token) return;
    let current = true;
    loadQueue().then(
      (next) => current && setState(next),
      () => current && setState({ status: "denied" }),
    );
    return () => {
      current = false;
    };
  }, [token]);

  return { state, refresh };
}

function SignIn() {
  return (
    <div className="max-w-md rounded-sheet bg-bg-surface p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-text-primary">Sign in to review</h2>
      <p className="mt-1 mb-4 text-[0.9375rem] text-text-body">Use the address Nikkei Nexus has on its admin list.</p>
      <SignInForm returnTo={countsPath("/moderate")} />
    </div>
  );
}

function useActions(refresh: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onAct = (action: Action) => {
    setBusy(true);
    setError(null);
    void act(action).then((failure) => {
      setError(failure);
      setBusy(false);
      refresh();
    });
  };
  return { busy, error, onAct };
}

/**
 * Events waiting for Nikkei Nexus, then reported pins. Anyone who is not a
 * moderator gets the same answer as a page that does not exist, so the queue
 * does not announce itself.
 */
export function Queue() {
  const session = useSession();
  const token = session.status === "in" ? session.token : null;
  const { state, refresh } = useQueue(token);
  const { busy, error, onAct } = useActions(refresh);

  if (session.status === "out") return <SignIn />;
  if (state.status === "checking") return <p className="text-sm text-text-secondary">Checking</p>;
  if (state.status === "denied") return <p className="text-[0.9375rem] text-text-body">This page is not available.</p>;

  return (
    <>
      {error ? (
        <p role="alert" className="mb-4 text-sm text-clay-700">
          {error}
        </p>
      ) : null}
      <Events events={state.events} onAct={onAct} busy={busy} />
      <Reports reports={state.reports} onAct={onAct} busy={busy} />
    </>
  );
}
