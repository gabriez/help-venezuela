/**
 * Geocoding via Nominatim (OpenStreetMap) — free, no API key required.
 *
 * Rate limit: max 1 request per second. We enforce a minimum 1s gap
 * via a simple module-level throttle.
 */

export interface GeocodeResult {
  displayName: string;
  lat: number;
  lng: number;
  /**
   * Nominatim bounding box: [south, north, west, east].
   *
   * OpenStreetMap devuelve esto como 4 strings en el JSON. Representa el
   * rectángulo geográfico que contiene al resultado — por ejemplo, para
   * "Caracas" sería el área metropolitana, para "Plaza Bolívar" sería
   * la cuadra de la plaza. Nos sirve para hacer fitBounds() en el mapa
   * y mostrar el área exacta.
   *
   * Llega como `["10.4", "10.5", "-66.9", "-66.8"]` → lo convertimos a
   * `[10.4, 10.5, -66.9, -66.8]` (number[]).
   */
  boundingbox?: [number, number, number, number];
}

// ─── Throttle: ensure at least 1 s between requests ──────────────────

let lastRequestTime = 0;

async function throttle(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < 1_000) {
    await new Promise((r) => setTimeout(r, 1_000 - elapsed));
  }
  lastRequestTime = Date.now();
}

// ─── Search ──────────────────────────────────────────────────────────

/**
 * Search for a place by name via Nominatim.
 * Results are biased toward Venezuela (`countrycodes=ve`).
 */
export async function searchLocation(
  query: string,
  signal?: AbortSignal,
): Promise<GeocodeResult[]> {
  if (!query.trim()) return [];

  await throttle();

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "json");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "6");
  url.searchParams.set("countrycodes", "ve");

  const res = await fetch(url.toString(), {
    signal,
    headers: {
      "User-Agent": "RefugiosAyudaVen/1.0 (mapa colaborativo)",
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Nominatim error: HTTP ${res.status}`);
  }

  const data: unknown[] = await res.json();
  return data.map((item: unknown) => {
    const row = item as Record<string, unknown>;

    // Nominatim devuelve boundingbox como string[4]: ["south", "north", "west", "east"]
    const rawBb = row.boundingbox as string[] | undefined;
    const boundingbox =
      rawBb && rawBb.length === 4
        ? ([
            parseFloat(rawBb[0]!), // south (lat mínima)
            parseFloat(rawBb[1]!), // north (lat máxima)
            parseFloat(rawBb[2]!), // west (lng mínima)
            parseFloat(rawBb[3]!), // east (lng máxima)
          ] as [number, number, number, number])
        : undefined;

    return {
      displayName: row.display_name as string,
      lat: parseFloat(row.lat as string),
      lng: parseFloat(row.lon as string),
      boundingbox,
    };
  });
}

/**
 * Reverse geocode: get a display address from lat/lng.
 */
export async function reverseGeocode(
  lat: number,
  lng: number,
  signal?: AbortSignal,
): Promise<string | null> {
  await throttle();

  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("format", "json");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));

  const res = await fetch(url.toString(), {
    signal,
    headers: {
      "User-Agent": "RefugiosAyudaVen/1.0 (mapa colaborativo)",
      Accept: "application/json",
    },
  });

  if (!res.ok) return null;

  const data: Record<string, unknown> = await res.json();
  return (data.display_name as string) ?? null;
}
