import { toggled, vocabulary } from "./vocabulary";

/**
 * How somebody is connected to Japan. Asked before anything else when a person
 * adds themselves, and shown on their pin. Several can be true at once.
 */
export const CONNECTIONS = [
  { id: "born", label: "Born in Japan" },
  { id: "lived", label: "Lived in Japan" },
  { id: "ancestry", label: "Have one or more ancestors from Japan" },
  { id: "study-culture", label: "Connected through study, culture or other" },
] as const;

/**
 * Generations counted from the first to emigrate, offered under "ancestors
 * from Japan". A family can be Sansei on one side and Yonsei on the other, so
 * any number can be picked.
 */
export const GENERATIONS = [
  { id: "issei", label: "Issei", ordinal: "1st" },
  { id: "nisei", label: "Nisei", ordinal: "2nd" },
  { id: "sansei", label: "Sansei", ordinal: "3rd" },
  { id: "yonsei", label: "Yonsei", ordinal: "4th" },
  { id: "gosei", label: "Gosei", ordinal: "5th" },
  { id: "rokusei", label: "Rokusei", ordinal: "6th" },
] as const;

export type GenerationId = (typeof GENERATIONS)[number]["id"];
export type ConnectionId = (typeof CONNECTIONS)[number]["id"] | GenerationId;

const ANCESTRY: ConnectionId = "ancestry";
const GENERATION_IDS = new Set<string>(GENERATIONS.map((generation) => generation.id));

const connections = vocabulary<ConnectionId>([...CONNECTIONS, ...GENERATIONS]);

export const keepKnownConnections = connections.keepKnown;
export const connectionLabel = connections.labelFor;

export const MIN_CONNECTIONS = 1;

export function isGeneration(id: string): id is GenerationId {
  return GENERATION_IDS.has(id);
}

/**
 * Picking a generation also picks "ancestors from Japan", and dropping that
 * drops every generation under it, so the two never disagree on a pin.
 */
export function toggleConnection(list: readonly ConnectionId[], id: ConnectionId): ConnectionId[] {
  const next = toggled(list, id);
  if (id === ANCESTRY && !next.includes(ANCESTRY)) return next.filter((kept) => !isGeneration(kept));
  if (isGeneration(id) && !next.includes(ANCESTRY)) return [...next, ANCESTRY];
  return next;
}

/** Generations say more than "ancestors from Japan", so they stand in for it on a pin. */
export function describeConnections(ids: readonly string[]): string {
  const hasGeneration = ids.some(isGeneration);
  return ids
    .filter((id) => !(hasGeneration && id === ANCESTRY))
    .map(connectionLabel)
    .join(", ");
}
