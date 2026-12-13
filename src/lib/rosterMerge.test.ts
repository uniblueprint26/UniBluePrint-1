/* eslint-disable @typescript-eslint/no-explicit-any -- test rows are loose JSON on purpose */
import { describe, it, expect } from "vitest";
// The app and the website share this pure merge logic, so it is tested from here
// (the root vitest config only looks under src/).
import {
  toSource,
  toSources,
  cleanPricelist,
  makeInitials,
  partnerRowToPatch,
  withPartnerDefaults,
  mergePartners,
  coachRowToPatch,
  withCoachDefaults,
  mergeCoaches,
  replaceInPlace,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../app/src/lib/rosterMerge.js";

const basePartners = () => [
  { id: "mpfitness", brand: "MPFitness", initials: "MP", initBg: "#15803D", filterKey: "fitness", category: "Personal Training", tagline: "More Than Fitness.", status: "live", verified: true, pricelist: [{ label: "A", price: "1" }], logo: 7 },
  { id: "energie", brand: "Energie Fitness", initials: "EF", initBg: "#0369A1", filterKey: "fitness", category: "Gym", tagline: "Gym", deal: "From 37.99", status: "live" },
  { id: "mbcuts", brand: "Manni The Barber", initials: "MB", initBg: "#374151", filterKey: "beauty", category: "Barber", status: "shell" },
];

const baseCoaches = () => [
  { id: 8, name: "Milan Piroska (MPFitness)", category: "Personal Training", filter: "Fitness", slug: "milan-piroska", heroImage: 3, from: "€50", pricelist: [{ label: "x", price: "€50" }], verified: true },
  { id: 16, name: "Zainab", category: "Finance", filter: "Finance", slug: "zainab-adeyemi", verified: true },
];

describe("image links", () => {
  it("turns an https link into a { uri } object", () => {
    expect(toSource("https://x.ie/a.jpg")).toEqual({ uri: "https://x.ie/a.jpg" });
    expect(toSource("  https://x.ie/a.jpg ")).toEqual({ uri: "https://x.ie/a.jpg" });
  });
  it("rejects anything that is not a web link", () => {
    expect(toSource("javascript:alert(1)")).toBeNull();
    expect(toSource("file:///etc/passwd")).toBeNull();
    expect(toSource("")).toBeNull();
    expect(toSource(null)).toBeNull();
    expect(toSource(5)).toBeNull();
  });
  it("maps a list and drops the bad ones", () => {
    expect(toSources(["https://a.ie/1.jpg", "nope", "http://a.ie/2.jpg"])).toEqual([
      { uri: "https://a.ie/1.jpg" },
      { uri: "http://a.ie/2.jpg" },
    ]);
    expect(toSources(null)).toEqual([]);
  });
});

describe("helpers", () => {
  it("cleans price lists", () => {
    expect(cleanPricelist([{ label: " Cut ", price: "€15" }, { label: "", price: "x" }, null, "str"])).toEqual([
      { label: "Cut", price: "€15" },
    ]);
    expect(cleanPricelist("nope")).toEqual([]);
  });
  it("makes initials", () => {
    expect(makeInitials("Tuam Fitness")).toBe("TF");
    expect(makeInitials("Orbits")).toBe("OR");
    expect(makeInitials("")).toBe("?");
  });
});

describe("mergePartners", () => {
  it("returns the base unchanged when there are no rows", () => {
    const base = basePartners();
    const out = mergePartners(base, [], []);
    expect(out).toEqual(base);
    expect(out).not.toBe(base);
  });

  it("overrides only the fields a row sets and keeps the bundled image", () => {
    const base = basePartners();
    const out = mergePartners(base, [{ id: "mpfitness", brand: "MPFitness", status: "live", tagline: "New line", deal: null, logo_url: null }]);
    const p = out.find((x: any) => x.id === "mpfitness");
    expect(p.tagline).toBe("New line");
    expect(p.category).toBe("Personal Training");
    expect(p.logo).toBe(7);
    expect(p.pricelist).toEqual([{ label: "A", price: "1" }]);
    // the base object itself is never changed
    expect(base[0].tagline).toBe("More Than Fitness.");
  });

  it("lets an override set a field to empty with an empty string", () => {
    const out = mergePartners(basePartners(), [{ id: "energie", brand: "Energie Fitness", status: "live", deal: "" }]);
    expect(out.find((x: any) => x.id === "energie").deal).toBe("");
  });

  it("replaces a bundled logo with an uploaded one", () => {
    const out = mergePartners(basePartners(), [{ id: "mpfitness", brand: "MPFitness", status: "live", logo_url: "https://x.ie/l.png" }]);
    expect(out[0].logo).toEqual({ uri: "https://x.ie/l.png" });
  });

  it("hides a hard coded partner when a row is hidden", () => {
    const out = mergePartners(basePartners(), [{ id: "energie", brand: "Energie Fitness", status: "hidden" }]);
    expect(out.map((x: any) => x.id)).toEqual(["mpfitness", "mbcuts"]);
  });

  it("hides a hard coded partner from the hidden id list alone", () => {
    const out = mergePartners(basePartners(), [], ["mpfitness", "mbcuts"]);
    expect(out.map((x: any) => x.id)).toEqual(["energie"]);
  });

  it("adds a new live partner with safe defaults", () => {
    const out = mergePartners(basePartners(), [{ id: "newgym", brand: "New Gym", status: "live", category: "Gym", tagline: "Hello", hero_url: "https://x.ie/h.jpg" }]);
    const p = out.find((x: any) => x.id === "newgym");
    expect(p.brand).toBe("New Gym");
    expect(p.initials).toBe("NG");
    expect(p.initBg).toBe("#1E3A5F");
    expect(p.filterKey).toBe("services");
    expect(p.verified).toBe(false);
    expect(p.status).toBe("live");
    expect(p.hero).toEqual({ uri: "https://x.ie/h.jpg" });
    expect(p.fromRoster).toBe(true);
    // optional blocks are absent, not empty, so the cards skip them
    expect("pricelist" in p).toBe(false);
    expect("services" in p).toBe(false);
    expect("gallery" in p).toBe(false);
    expect("deal" in p).toBe(false);
  });

  it("renders a partner that has only a name", () => {
    const out = mergePartners([], [{ id: "x", brand: "Just A Name", status: "live" }]);
    expect(out).toHaveLength(1);
    const p = out[0];
    expect(typeof p.brand).toBe("string");
    expect(typeof p.initials).toBe("string");
    expect(typeof p.category).toBe("string");
    expect(typeof p.tagline).toBe("string");
    expect(p.filterKey).toBe("services");
  });

  it("keeps a coming soon partner as shell", () => {
    const out = mergePartners([], [{ id: "soon", brand: "Soon Co", status: "shell", filter_key: "food" }]);
    expect(out[0].status).toBe("shell");
    expect(out[0].filterKey).toBe("food");
  });

  it("ignores draft rows, even ones that match a hard coded id", () => {
    const out = mergePartners(basePartners(), [
      { id: "mpfitness", brand: "Changed", status: "draft", tagline: "draft line" },
      { id: "tuamfitness", brand: "Tuam Fitness", status: "draft" },
    ]);
    expect(out.find((x: any) => x.id === "mpfitness").tagline).toBe("More Than Fitness.");
    expect(out.find((x: any) => x.id === "tuamfitness")).toBeUndefined();
  });

  it("falls back to services for an unknown category key and cleans the price list", () => {
    const out = mergePartners([], [{ id: "p", brand: "P", status: "live", filter_key: "weird", pricelist: [{ label: "Cut", price: "€15" }, { label: "", price: "1" }] }]);
    expect(out[0].filterKey).toBe("services");
    expect(out[0].pricelist).toEqual([{ label: "Cut", price: "€15" }]);
  });

  it("puts new partners after the base, by sort order then name", () => {
    const out = mergePartners(basePartners(), [
      { id: "b", brand: "B", status: "live", sort_order: 2 },
      { id: "a", brand: "A", status: "live", sort_order: 1 },
    ]);
    expect(out.slice(-2).map((x: any) => x.id)).toEqual(["a", "b"]);
  });

  it("does not let extra json change the id or status", () => {
    const patch = partnerRowToPatch({ id: "safe", brand: "Safe", status: "live", extra: { id: "evil", status: "hidden", services: ["One"], __proto__: { polluted: true } } });
    expect(patch.id).toBe("safe");
    expect(patch.status).toBe("live");
    expect(patch.services).toEqual(["One"]);
    expect(({} as any).polluted).toBeUndefined();
  });

  it("does not crash on bad rows", () => {
    const out = mergePartners(basePartners(), [null, {}, { id: 5 }, { id: "ok", brand: "Ok", status: "live" }] as any);
    expect(out.map((x: any) => x.id)).toContain("ok");
  });
});

describe("mergeCoaches", () => {
  it("returns the base unchanged when there are no rows", () => {
    expect(mergeCoaches(baseCoaches(), [], [])).toEqual(baseCoaches());
  });

  it("overrides a hard coded coach by id and keeps its bundled picture", () => {
    const out = mergeCoaches(baseCoaches(), [{ id: 8, slug: "milan-piroska", name: "Milan P", status: "live", tagline: "New", hero_url: null }]);
    const c = out.find((x: any) => x.id === 8);
    expect(c.name).toBe("Milan P");
    expect(c.tagline).toBe("New");
    expect(c.heroImage).toBe(3);
    expect(c.category).toBe("Personal Training");
  });

  it("marks coaches with portal prices so they are not charged online", () => {
    const withPrices = mergeCoaches(baseCoaches(), [{ id: 8, slug: "m", name: "M", status: "live", from_price: "€60" }]).find((x: any) => x.id === 8);
    expect(withPrices.rosterPrices).toBe(true);
    expect(withPrices.from).toBe("€60");
    const noPrices = mergeCoaches(baseCoaches(), [{ id: 8, slug: "m", name: "M", status: "live", tagline: "x" }]).find((x: any) => x.id === 8);
    expect(noPrices.rosterPrices).toBeUndefined();
  });

  it("hides a coach", () => {
    const out = mergeCoaches(baseCoaches(), [{ id: 16, slug: "zainab-adeyemi", name: "Zainab", status: "hidden" }]);
    expect(out.map((x: any) => x.id)).toEqual([8]);
    expect(mergeCoaches(baseCoaches(), [], ["8"]).map((x: any) => x.id)).toEqual([16]);
  });

  it("adds a new coach with defaults and picture links as { uri }", () => {
    const out = mergeCoaches(baseCoaches(), [{
      id: 1000, slug: "new-coach", name: "New Coach", status: "live", filter: "Fitness",
      hero_url: "https://x.ie/h.jpg", avatar_url: "https://x.ie/a.jpg", gallery_urls: ["https://x.ie/1.jpg", "bad"],
      chips: ["One", " ", "Two"], services: ["S1"], pricelist: [{ label: "Hour", price: "€40" }], availability: "taking",
    }]);
    const c = out.find((x: any) => x.id === 1000);
    expect(c.heroImage).toEqual({ uri: "https://x.ie/h.jpg" });
    expect(c.avatar).toEqual({ uri: "https://x.ie/a.jpg" });
    expect(c.gallery).toEqual([{ uri: "https://x.ie/1.jpg" }]);
    expect(c.chips).toEqual(["One", "Two"]);
    expect(c.availability).toBe("taking");
    expect(c.verified).toBe(false);
    expect(c.rosterPrices).toBe(true);
    expect(c.slug).toBe("new-coach");
  });

  it("renders a coach that has only a name", () => {
    const out = mergeCoaches([], [{ id: 1001, slug: "just-a-name", name: "Just A Name", status: "live" }]);
    const c = out[0];
    expect(c.name).toBe("Just A Name");
    expect(c.bio).toBe("");
    expect(c.tagline).toBe("");
    expect(c.location).toBe("");
    expect(c.from).toBe("");
    expect(c.services).toEqual([]);
    expect(c.gallery).toEqual([]);
    expect(c.pricelist).toEqual([]);
    expect(c.heroImage).toBeNull();
    expect(c.availability).toBeNull();
  });

  it("uses the avatar for the card when there is no hero", () => {
    const out = mergeCoaches([], [{ id: 1002, slug: "av", name: "Av", status: "live", avatar_url: "https://x.ie/a.jpg" }]);
    expect(out[0].heroImage).toEqual({ uri: "https://x.ie/a.jpg" });
  });

  it("ignores draft coaches and treats availability none as no badge", () => {
    expect(mergeCoaches(baseCoaches(), [{ id: 1, slug: "eman", name: "Eman", status: "draft" }])).toEqual(baseCoaches());
    expect(coachRowToPatch({ id: 9, availability: "none" }).availability).toBeNull();
  });

  it("gives each new coach an id of 1000 or more without touching a hard coded id", () => {
    const out = mergeCoaches(baseCoaches(), [{ id: 1000, slug: "a", name: "A", status: "live" }]);
    expect(out.map((x: any) => x.id)).toEqual([8, 16, 1000]);
  });
});

describe("defaults and in place replace", () => {
  it("fills what the cards read", () => {
    expect(withPartnerDefaults({ id: "z", brand: "" }).brand).toBe("Partner");
    expect(withCoachDefaults({ id: 1005, name: "" }).name).toBe("Coach");
    expect(withCoachDefaults({ id: 1005, name: "X" }).slug).toBe("coach-1005");
  });

  it("replaces an array in place so every importer sees the change", () => {
    const list = [1, 2, 3];
    const same = replaceInPlace(list, [9]);
    expect(same).toBe(list);
    expect(list).toEqual([9]);
  });
});
