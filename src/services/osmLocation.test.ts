import { afterEach, describe, expect, it, vi } from "vitest";

import { searchAddress } from "./osmLocation";

afterEach(() => vi.unstubAllGlobals());

describe("OpenStreetMap address lookup", () => {
  it("returns the coordinates and actual label supplied by geocoding", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          display_name: "Yaba, Lagos, Nigeria",
          lat: "6.5068212",
          lon: "3.3754881",
        },
      ],
    });
    vi.stubGlobal("fetch", fetcher);
    const address = await searchAddress("Yaba, Lagos");
    expect(address).toEqual({
      label: "Yaba, Lagos, Nigeria",
      latitude: 6.5068212,
      longitude: 3.3754881,
    });
    expect(fetcher.mock.calls[0][0]).toContain("countrycodes=ng");
  });
});
