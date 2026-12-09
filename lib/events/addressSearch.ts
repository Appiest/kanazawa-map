import { MAX_BOUNDS } from "@/lib/config";

/**
 * Looks up an event's address as somebody types it. Photon is built for
 * search-as-you-type, which Nominatim's usage policy does not allow.
 */
const PHOTON = "https://photon.komoot.io/api/";
const USER_AGENT = "NikkeiCounts/0.1 (community map)";

export type AddressMatch = { label: string; name: string | null; lng: number; lat: number };

type PhotonProperties = Partial<
  Record<"name" | "housenumber" | "street" | "city" | "state" | "postcode" | "countrycode", string>
>;

type PhotonFeature = {
  properties?: PhotonProperties;
  geometry?: { coordinates?: [number, number] };
};

function streetLine(place: PhotonProperties): string | null {
  if (!place.street) return null;
  return place.housenumber ? `${place.housenumber} ${place.street}` : place.street;
}

function stateLine(place: PhotonProperties): string | null {
  const parts = [place.state, place.postcode].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : null;
}

/** "Japanese American National Museum, 100 North Central Avenue, Los Angeles, California 90012" */
export function addressLabel(place: PhotonProperties): string {
  const named = place.name && place.name !== place.street ? place.name : null;
  return [named, streetLine(place), place.city, stateLine(place)].filter(Boolean).join(", ").slice(0, 200);
}

function toMatch(feature: PhotonFeature): AddressMatch | null {
  const [lng, lat] = feature.geometry?.coordinates ?? [];
  const place = feature.properties ?? {};
  const label = addressLabel(place);
  if (typeof lng !== "number" || typeof lat !== "number" || !label) return null;
  return { label, name: place.name ?? null, lng, lat };
}

export async function searchAddresses(query: string): Promise<AddressMatch[]> {
  const [[west, south], [east, north]] = MAX_BOUNDS;
  const params = new URLSearchParams({ q: query, limit: "5", lang: "en", bbox: `${west},${south},${east},${north}` });
  try {
    const response = await fetch(`${PHOTON}?${params}`, {
      headers: { "User-Agent": USER_AGENT },
      next: { revalidate: 86400 },
    });
    if (!response.ok) return [];
    const body = (await response.json()) as { features?: PhotonFeature[] };
    return (body.features ?? []).map(toMatch).filter((match): match is AddressMatch => match !== null);
  } catch {
    return [];
  }
}
