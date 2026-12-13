/* eslint-disable @typescript-eslint/no-explicit-any -- test rows are loose JSON on purpose */
import { describe, it, expect, vi } from "vitest";
import {
  registerRosterTarget,
  registerRosterDerived,
  setRosterData,
  getRosterVersion,
  subscribeRoster,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../app/src/lib/rosterStore.js";

describe("roster store", () => {
  it("merges into the registered arrays in place and tells subscribers", () => {
    const PARTNERS: any[] = [
      { id: "a", brand: "A", status: "live" },
      { id: "b", brand: "B", status: "live" },
    ];
    const COACHES: any[] = [{ id: 2, name: "Two" }];
    registerRosterTarget("partners", PARTNERS);
    registerRosterTarget("coaches", COACHES);
    const live: any[] = [];
    registerRosterDerived(() => {
      live.length = 0;
      live.push(...PARTNERS.filter(p => p.status === "live"));
    });
    expect(live.map(p => p.id)).toEqual(["a", "b"]);

    const seen = vi.fn();
    const stop = subscribeRoster(seen);
    const before = getRosterVersion();
    const sameArray = PARTNERS;

    setRosterData({
      partners: [
        { id: "a", brand: "A", status: "live", tagline: "Changed" },
        { id: "c", brand: "C", status: "live", category: "Gym" },
      ],
      coaches: [{ id: 1000, slug: "n", name: "New", status: "live" }],
      hidden: [{ kind: "partner", id: "b" }],
    });

    expect(PARTNERS).toBe(sameArray);
    expect(PARTNERS.map(p => p.id)).toEqual(["a", "c"]);
    expect(PARTNERS[0].tagline).toBe("Changed");
    expect(COACHES.map(c => c.id)).toEqual([2, 1000]);
    expect(live.map(p => p.id)).toEqual(["a", "c"]);
    expect(getRosterVersion()).toBe(before + 1);
    expect(seen).toHaveBeenCalledTimes(1);

    // The hard coded list comes back when the roster is emptied (offline base).
    setRosterData({ partners: [], coaches: [], hidden: [] });
    expect(PARTNERS.map(p => p.id)).toEqual(["a", "b"]);
    expect(PARTNERS[0].tagline).toBeUndefined();
    expect(COACHES.map(c => c.id)).toEqual([2]);
    stop();
  });
});
