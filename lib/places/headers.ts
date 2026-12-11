/**
 * Rough place of a request, from the website host's network-location headers (Vercel sets
 * x-vercel-ip-city, URL-encoded, plus region and country codes). Only the city, region and
 * country are kept; the internet address is never read here or stored.
 */
export type SignInPlace = { city: string; region: string | null; country: string | null };

function decode(value: string | null): string | null {
  if (!value) return null;
  let text = value;
  try {
    text = decodeURIComponent(value);
  } catch {
    // keep the raw value
  }
  text = text.replace(/\s+/g, " ").trim();
  return text || null;
}

export function placeFromHeaders(h: { get(name: string): string | null }): SignInPlace | null {
  const city = decode(h.get("x-vercel-ip-city"));
  if (!city) return null;
  const region = decode(h.get("x-vercel-ip-country-region"));
  const country = decode(h.get("x-vercel-ip-country"));
  return {
    city: city.slice(0, 80),
    region: region ? region.slice(0, 10) : null,
    country: country && /^[A-Za-z]{2}$/.test(country) ? country.toUpperCase() : null,
  };
}

/** Same rule as the database's place_key(): trimmed, single spaces, case ignored. */
export function cleanPlace(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}
