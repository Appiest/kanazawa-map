"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { MagnifyingGlassIcon, MapPinIcon } from "@phosphor-icons/react";
import type { AddressMatch } from "@/lib/events/addressSearch";
import { authorizedFetch } from "@/lib/http/client";

const PAUSE_MS = 350;
const MIN_LETTERS = 3;

type Lookup = { status: "idle" | "searching" | "none" } | { status: "found"; matches: AddressMatch[] };

async function lookUp(query: string): Promise<Lookup> {
  const response = await authorizedFetch(`/geocode/search?q=${encodeURIComponent(query)}`);
  if (!response?.ok) return { status: "none" };
  const { matches } = (await response.json()) as { matches: AddressMatch[] };
  return matches.length > 0 ? { status: "found", matches } : { status: "none" };
}

/** Asks once the typing pauses, and forgets any answer that arrives for an older query. */
function useAddressLookup(query: string, picked: boolean): Lookup {
  const [lookup, setLookup] = useState<Lookup>({ status: "idle" });
  const tooShort = picked || query.trim().length < MIN_LETTERS;

  useEffect(() => {
    if (tooShort) return;
    let current = true;
    const timer = window.setTimeout(() => {
      setLookup({ status: "searching" });
      void lookUp(query.trim()).then((next) => current && setLookup(next));
    }, PAUSE_MS);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [query, tooShort]);

  return tooShort ? { status: "idle" } : lookup;
}

const STATUS_TEXT: Partial<Record<Lookup["status"], string>> = {
  searching: "Looking up addresses",
  none: "No address found. Try the street and city.",
};

type Props = {
  value: AddressMatch | null;
  onPick: (match: AddressMatch | null) => void;
};

/**
 * A combobox: type, then pick one of up to five matches with the pointer or
 * the arrow keys. The event goes on the point the address names, so nobody
 * has to steer the map to it.
 */
export function AddressSearch({ value, onPick }: Props) {
  const id = useId();
  const [query, setQuery] = useState(value?.label ?? "");
  const [active, setActive] = useState(0);
  const lookup = useAddressLookup(query, value !== null && value.label === query);
  const matches = lookup.status === "found" ? lookup.matches : [];
  const open = matches.length > 0;

  const pick = (match: AddressMatch) => {
    setQuery(match.label);
    onPick(match);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive((index) => (index + 1) % matches.length),
      ArrowUp: () => setActive((index) => (index - 1 + matches.length) % matches.length),
      Enter: () => pick(matches[Math.min(active, matches.length - 1)]),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  };

  const status = STATUS_TEXT[lookup.status];

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-text-primary">
        Where
      </label>
      <div className="relative">
        <MagnifyingGlassIcon size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-secondary" />
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open ? `${id}-option-${active}` : undefined}
          aria-describedby={`${id}-status`}
          required
          autoComplete="off"
          value={query}
          placeholder="100 N Central Ave, Los Angeles"
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            if (value) onPick(null);
          }}
          onKeyDown={onKeyDown}
          className="w-full rounded-control border border-field-border bg-bg-surface py-2 pr-3 pl-9 text-[0.9375rem] text-text-primary placeholder:text-text-disabled focus:border-paper-600 focus:outline-none"
        />
      </div>
      {open ? (
        <ul id={`${id}-list`} role="listbox" aria-label="Matching addresses" className="overflow-hidden rounded-control bg-bg-surface shadow-lg ring-1 ring-paper-200">
          {matches.map((match, index) => (
            <li
              key={`${match.lng},${match.lat},${match.label}`}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === active}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => pick(match)}
              onPointerEnter={() => setActive(index)}
              className={`flex cursor-pointer items-start gap-2 px-3 py-2 text-sm text-text-body ${index === active ? "bg-bg-hover" : ""}`}
            >
              <MapPinIcon size={16} weight="fill" aria-hidden className="mt-0.5 shrink-0 text-event" />
              {match.label}
            </li>
          ))}
        </ul>
      ) : null}
      <p id={`${id}-status`} role="status" className="min-h-5 text-sm text-text-secondary">
        {status ?? ""}
      </p>
    </div>
  );
}
