"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { HourglassMediumIcon } from "@phosphor-icons/react";
import { Marker, type Map as MapLibreMap } from "maplibre-gl";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import type { AddressMatch } from "@/lib/events/addressSearch";
import type { NewGathering } from "@/lib/gatherings/repository";
import { cameraDuration } from "@/lib/motion";
import { useEscapeKey } from "@/lib/useEscapeKey";
import { markerElement } from "@/components/map/markerElement";
import { AddressSearch } from "./AddressSearch";

type Step = "describing" | "done";

type Values = { title: string; note: string; when: string; address: AddressMatch | null };

/** Two hours from now, rounded to the hour: the most likely thing somebody means. */
function defaultWhen(): string {
  const at = new Date(Date.now() + 2 * 3600000);
  at.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}T${pad(at.getHours())}:${pad(at.getMinutes())}`;
}

/** Shows the event's marker on the address while the form is open, and flies there when it changes. */
function usePreviewMarker(map: MapLibreMap | null, address: AddressMatch | null) {
  useEffect(() => {
    if (!map || !address) return;
    const marker = new Marker({ element: markerElement("event", 52), anchor: "bottom" })
      .setLngLat([address.lng, address.lat])
      .addTo(map);
    map.flyTo({
      center: [address.lng, address.lat],
      zoom: Math.max(map.getZoom(), 14),
      padding: { bottom: Math.round(map.getContainer().clientHeight * 0.45), top: 0, left: 0, right: 0 },
      duration: cameraDuration(1100),
    });
    return () => {
      marker.remove();
    };
  }, [map, address]);
}

function toNewGathering(values: Values, address: AddressMatch): NewGathering {
  return {
    title: values.title.trim(),
    place: address.label,
    note: values.note.trim() || null,
    lng: address.lng,
    lat: address.lat,
    startsAt: new Date(values.when).toISOString(),
  };
}

type Props = {
  map: MapLibreMap | null;
  onPost: (gathering: NewGathering) => Promise<void>;
  onClose: () => void;
};

/** Posting an event for Nikkei Nexus to review. Mounted by the map's dock; it reports back when it closes. */
export function GatheringFlow({ map, onPost, onClose }: Props) {
  const [step, setStep] = useState<Step>("describing");
  const [values, setValues] = useState<Values>(() => ({ title: "", note: "", when: defaultWhen(), address: null }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEscapeKey(true, onClose);
  usePreviewMarker(map, step === "describing" ? values.address : null);

  const patch = (next: Partial<Values>) => setValues((current) => ({ ...current, ...next }));

  const submit = async () => {
    if (!values.address) {
      setError("Pick the address from the list, so the event lands in the right spot.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onPost(toNewGathering(values, values.address));
      setStep("done");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not post that");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel label="Post an event" focusKey={step}>
      <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.12 }}>
        {step === "describing" ? (
          <DetailsStep values={values} onChange={patch} onSubmit={submit} onCancel={onClose} busy={busy} error={error} />
        ) : (
          <DoneStep onClose={onClose} />
        )}
      </motion.div>
    </Panel>
  );
}

type DetailsProps = {
  values: Values;
  onChange: (patch: Partial<Values>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  busy: boolean;
  error: string | null;
};

function DetailsStep({ values, onChange, onSubmit, onCancel, busy, error }: DetailsProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <h2 className="text-xl font-semibold text-text-primary">Post an event</h2>
      <div className="mt-4 max-h-[52vh] space-y-3 overflow-y-auto pr-1">
        <Field
          label="What"
          value={values.title}
          onChange={(v) => onChange({ title: v })}
          placeholder="The Japanese American National Museum (JANM) grand re-opening"
          required
          autoFocus
          maxLength={80}
        />
        <AddressSearch value={values.address} onPick={(address) => onChange({ address })} />
        <div className="space-y-1.5">
          <label htmlFor="event-when" className="block text-sm font-medium text-text-primary">
            When
          </label>
          <input
            id="event-when"
            type="datetime-local"
            required
            value={values.when}
            onChange={(event) => onChange({ when: event.target.value })}
            className="w-full rounded-control border border-field-border bg-bg-surface px-3 py-2 text-[0.9375rem] text-text-primary focus:border-paper-600 focus:outline-none"
          />
        </div>
        <Field
          label="Anything else"
          value={values.note}
          onChange={(v) => onChange({ note: v })}
          placeholder="Free entry. Doors open at 10."
          hint="Optional."
          maxLength={280}
          multiline
        />
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-clay-700">
          {error}
        </p>
      ) : null}
      <div className="mt-4 flex items-center gap-2">
        <Button type="submit" disabled={busy}>
          {busy ? "Sending" : "Send for review"}
        </Button>
        <Button variant="quiet" onClick={onCancel} className="ml-auto">
          Cancel
        </Button>
      </div>
    </form>
  );
}

function DoneStep({ onClose }: { onClose: () => void }) {
  return (
    <>
      <h2 className="flex items-center gap-2 text-xl font-semibold text-text-primary">
        <HourglassMediumIcon size={22} weight="fill" aria-hidden className="text-event" />
        Sent to Nikkei Nexus
      </h2>
      <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-text-body">
        We will email you when it is approved. Until then only you can see it on the map, faded out. It comes down on
        its own once the time passes.
      </p>
      <div className="mt-4">
        <Button onClick={onClose}>Done</Button>
      </div>
    </>
  );
}
