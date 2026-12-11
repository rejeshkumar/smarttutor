import { describe, expect, it } from "vitest";
import { signInPlaceLabel } from "@/lib/admin/usage";
import { cleanPlace, placeFromHeaders } from "@/lib/places/headers";

const h = (values: Record<string, string>) => ({ get: (name: string) => values[name] ?? null });

describe("placeFromHeaders", () => {
  it("decodes the host's city header and keeps region and country", () => {
    expect(
      placeFromHeaders(h({ "x-vercel-ip-city": "Thiruvananthapuram", "x-vercel-ip-country-region": "KL", "x-vercel-ip-country": "in" })),
    ).toEqual({ city: "Thiruvananthapuram", region: "KL", country: "IN" });
    expect(placeFromHeaders(h({ "x-vercel-ip-city": "New%20Delhi" }))?.city).toBe("New Delhi");
  });
  it("returns nothing without a city, and survives bad encoding", () => {
    expect(placeFromHeaders(h({ "x-vercel-ip-country": "IN" }))).toBeNull();
    expect(placeFromHeaders(h({ "x-vercel-ip-city": "%E0%A4" }))?.city).toBe("%E0%A4");
    expect(placeFromHeaders(h({ "x-vercel-ip-city": "Kochi", "x-vercel-ip-country": "IND" }))?.country).toBeNull();
  });
});

describe("cleanPlace", () => {
  it("tidies spaces and caps length", () => {
    expect(cleanPlace("  St.  Thomas   School ", 120)).toBe("St. Thomas School");
    expect(cleanPlace("x".repeat(200), 60)).toHaveLength(60);
    expect(cleanPlace(null, 60)).toBe("");
  });
});

describe("signInPlaceLabel", () => {
  it("shows city and region, and the country only outside India", () => {
    expect(signInPlaceLabel({ city: "Kochi", region: "KL", country: "IN" })).toBe("Kochi, KL");
    expect(signInPlaceLabel({ city: "Dubai", region: "DU", country: "AE" })).toBe("Dubai, DU, AE");
    expect(signInPlaceLabel({ city: null, region: null, country: null })).toBe("Not known");
  });
});
