/* eslint-disable @typescript-eslint/no-explicit-any -- test rows are loose JSON on purpose */
import { describe, it, expect } from "vitest";
// The app and the website share these pure Weekly Blueprint modules, so they are tested from here
// (the root vitest config only looks under src/).
import {
  LAYOUTS,
  layoutById,
  validLayoutId,
  layoutsFor,
  bestLayoutFor,
  coverageProblems,
  cleanPhoto,
  cleanPhotoList,
  resolveSlots,
  emptySlotCount,
  overlayStyle,
  focusPosition,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../../app/src/lib/weekly/collage.js";
import {
  fitTitle,
  cleanCover,
  seriesText,
  counterText,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../../app/src/lib/weekly/cover.js";
import {
  BLOCK_SPECS,
  BLOCK_TYPES,
  MAX_BLOCKS,
  cleanBlock,
  cleanBlocks,
  blockDefaults,
  isBlockEmpty,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../../app/src/lib/weekly/blocks.js";
import {
  normaliseLayout,
  buildLayoutPages,
  estimateReadingMinutes,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../../app/src/lib/weekly/layout.js";
import {
  issueStatus,
  canApprove,
  canPublish,
  dublinLocalToIso,
  isoToDublinLocal,
  scheduleProblem,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../../app/src/lib/weekly/publish.js";
import {
  TEMPLATES,
  templateBySlug,
  instantiateTemplate,
  templateFromLayout,
  templateProblems,
  PAGE_PRESETS,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../../app/src/lib/weekly/templates.js";
import {
  validateLayout,
  problemCounts,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../../app/src/lib/weekly/validate.js";
// @ts-expect-error plain JavaScript file in the app folder
import { hasDash, isHttps, parseInline } from "../../../app/src/lib/weekly/text.js";

const photo = (n: number) => ({ url: `https://example.test/p${n}.jpg`, alt: `Photo ${n}`, credit: "UBP" });

describe("collage layouts", () => {
  it("has at least twelve layouts with unique ids", () => {
    expect(LAYOUTS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(LAYOUTS.map((l: any) => l.id)).size).toBe(LAYOUTS.length);
  });

  it("every layout has a slot count that matches and stays inside the page", () => {
    for (const l of LAYOUTS as any[]) {
      expect(l.slots.length, l.id).toBe(l.count);
      for (const s of l.slots) {
        expect(s.x, l.id).toBeGreaterThanOrEqual(0);
        expect(s.y, l.id).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w, l.id).toBeLessThanOrEqual(100.01);
        expect(s.y + s.h, l.id).toBeLessThanOrEqual(100.01);
      }
    }
  });

  it("tiling layouts cover the page exactly once", () => {
    for (const l of (LAYOUTS as any[]).filter((x) => x.tiles)) {
      expect(coverageProblems(l), l.id).toEqual([]);
    }
  });

  it("the check notices a gap and an overlap", () => {
    const gap = { slots: [{ x: 0, y: 0, w: 50, h: 100 }] };
    const lap = { slots: [{ x: 0, y: 0, w: 100, h: 100 }, { x: 0, y: 0, w: 10, h: 10 }] };
    expect(coverageProblems(gap).length).toBeGreaterThan(0);
    expect(coverageProblems(lap).length).toBeGreaterThan(0);
    expect(coverageProblems("nope")).toEqual(["unknown layout"]);
  });

  it("falls back for an unknown id and finds a layout for a photo count", () => {
    expect(layoutById("nope")).toBeFalsy();
    expect(layoutById(validLayoutId("nope"))).toBeTruthy();
    expect(layoutsFor(3)[0].count).toBe(3);
    expect(layoutById(bestLayoutFor(1)).count).toBe(1);
    expect(layoutById(bestLayoutFor(6)).count).toBe(6);
    expect(layoutById(bestLayoutFor(0))).toBeTruthy();
  });

  it("fills slots in order and counts the empty ones", () => {
    const slots = resolveSlots("grid-4", [photo(1), null, photo(3)]);
    expect(slots).toHaveLength(4);
    expect(emptySlotCount("grid-4", [photo(1), null, photo(3)])).toBe(2);
    expect(emptySlotCount("grid-4", [])).toBe(4);
  });

  it("rejects photos that are not https and clamps the focus point", () => {
    expect(cleanPhoto({ url: "http://example.test/a.jpg" })).toBeFalsy();
    expect(cleanPhoto({ url: "javascript:alert(1)" })).toBeFalsy();
    const p = cleanPhoto({ url: "https://example.test/a.jpg", focus: { x: 400, y: -20 } });
    expect(p.focus.x).toBeLessThanOrEqual(100);
    expect(p.focus.y).toBeGreaterThanOrEqual(0);
    expect(cleanPhotoList([photo(1), { url: "ftp://x" }, photo(2)]).filter(Boolean).length).toBe(2);
  });

  it("turns a focus point into a CSS position", () => {
    expect(focusPosition({ x: 30, y: 70 })).toEqual({ x: "30%", y: "70%" });
  });

  it("the overlay gets stronger with the slider and is clamped", () => {
    const a = overlayStyle("navy", 0, "#1E3A5F");
    const b = overlayStyle("navy", 100, "#1E3A5F");
    const c = overlayStyle("navy", 900, "#1E3A5F");
    expect(b.alpha).toBeGreaterThan(a.alpha);
    expect(c.alpha).toBe(b.alpha);
  });
});

describe("cover", () => {
  it("shrinks a long title to fit and never goes below the minimum", () => {
    const short = fitTitle("The Weekly Blueprint");
    const long = fitTitle("A very long title about everything that happened across the whole country this week");
    expect(long.fontSize).toBeLessThan(short.fontSize);
    expect(long.fontSize).toBeGreaterThanOrEqual(22);
    expect(long.lines.length).toBeLessThanOrEqual(3);
  });

  it("keeps a forced line break and handles empty text", () => {
    expect(fitTitle("Back in\nthe swing").lines.length).toBeGreaterThanOrEqual(2);
    expect(fitTitle("").lines).toEqual([]);
    expect(fitTitle(undefined as any).lines).toEqual([]);
  });

  it("cleans a cover and survives rubbish", () => {
    const c = cleanCover({ title: "Hello", layout: "nope", photos: "x", overlay: { strength: 500 } });
    expect(c.title).toBe("Hello");
    expect(layoutById(c.layout)).toBeTruthy();
    expect(c.overlay.strength).toBeLessThanOrEqual(100);
    expect(() => cleanCover(null)).not.toThrow();
  });

  it("builds the series code and page counter", () => {
    expect(counterText(0, 8)).toBe("01/08");
    expect(typeof seriesText({ series: "S01 / E02" }, 2)).toBe("string");
  });
});

describe("blocks", () => {
  it("has at least twenty five block types, each with a label and fields", () => {
    expect(BLOCK_TYPES.length).toBeGreaterThanOrEqual(25);
    for (const t of BLOCK_TYPES) {
      expect(BLOCK_SPECS[t].label, t).toBeTruthy();
      expect(Array.isArray(BLOCK_SPECS[t].fields), t).toBe(true);
    }
  });

  it("drops an unknown type and anything that is not an object", () => {
    expect(cleanBlock({ type: "script", text: "x" })).toBeNull();
    expect(cleanBlock(null)).toBeNull();
    expect(cleanBlock("headline")).toBeNull();
  });

  it("drops an empty block unless the editor asks to keep it", () => {
    expect(cleanBlock({ type: "headline", text: "" })).toBeNull();
    expect(cleanBlock({ type: "headline", text: "" }, { keepEmpty: true })).toBeTruthy();
    expect(isBlockEmpty({ type: "button", label: "Go" })).toBe(true);
    expect(isBlockEmpty({ type: "button", label: "Go", url: "https://example.test" })).toBe(false);
    expect(isBlockEmpty({ type: "poll", question: "Q", options: ["a"] })).toBe(true);
  });

  it("clamps long text and only keeps https pictures", () => {
    const b = cleanBlock({ type: "headline", text: "x".repeat(5000) });
    expect(b.text.length).toBeLessThan(1000);
    const p = cleanBlock({ type: "photo", photo: { url: "http://example.test/a.jpg" } });
    expect(p).toBeNull();
  });

  it("makes block ids unique and caps the list", () => {
    const same = cleanBlocks([
      { type: "headline", text: "A", id: "x" },
      { type: "headline", text: "B", id: "x" },
    ]);
    expect(new Set(same.map((b: any) => b.id)).size).toBe(2);
    const many = Array.from({ length: MAX_BLOCKS + 20 }, (_, i) => ({ type: "headline", text: `H${i}` }));
    expect(cleanBlocks(many)).toHaveLength(MAX_BLOCKS);
    expect(cleanBlocks("nope")).toEqual([]);
  });

  it("every type has defaults that clean to a block of the same type", () => {
    for (const t of BLOCK_TYPES) {
      const d = blockDefaults(t);
      expect(d.type, t).toBe(t);
      expect(cleanBlock(d, { keepEmpty: true }), t).toBeTruthy();
    }
  });

  it("reads simple bold and italic marks", () => {
    const parts = parseInline("a **b** and *c*");
    expect(parts.length).toBeGreaterThan(1);
  });
});

describe("layout", () => {
  const raw = () => ({
    version: 1,
    accent: "#1E3A5F",
    pages: [
      { id: "c", kind: "cover", title: "Hello", photos: [photo(1)], layout: "hero" },
      { id: "b", kind: "blocks", blocks: [{ type: "headline", text: "Story", id: "h" }] },
      { id: "s", kind: "standard", key: "contents" },
    ],
  });

  it("normalises a saved layout and keeps page order", () => {
    const l = normaliseLayout(raw());
    expect(l.pages.map((p: any) => p.kind)).toEqual(["cover", "blocks", "standard"]);
  });

  it("returns something safe for rubbish", () => {
    expect(() => normaliseLayout(null)).not.toThrow();
    expect(() => normaliseLayout({ pages: "x" })).not.toThrow();
    expect(() => normaliseLayout({ pages: [null, 3, { kind: "script" }] })).not.toThrow();
  });

  it("drops an unknown page kind and a standard page with an unknown key", () => {
    const l = normaliseLayout({ pages: [{ id: "a", kind: "script" }, { id: "b", kind: "standard", key: "nope" }, raw().pages[0]] });
    expect(l.pages.map((p: any) => p.kind)).toEqual(["cover"]);
  });

  it("builds reader pages and estimates a reading time", () => {
    const l = normaliseLayout(raw());
    expect(buildLayoutPages(l, { content: {} }).length).toBeGreaterThan(0);
    expect(estimateReadingMinutes(l)).toBeGreaterThanOrEqual(1);
  });
});

describe("publish rules and Dublin time", () => {
  it("26 December 2026 09:00 in Dublin is 09:00 UTC (winter time)", () => {
    expect(dublinLocalToIso("2026-12-26T09:00")).toBe("2026-12-26T09:00:00.000Z");
  });

  it("summer time is one hour ahead of UTC", () => {
    expect(dublinLocalToIso("2027-07-01T09:00")).toBe("2027-07-01T08:00:00.000Z");
  });

  it("round trips a local time and rejects bad input", () => {
    for (const s of ["2026-12-26T09:00", "2027-03-28T00:30", "2027-03-28T03:30", "2027-10-31T12:15", "2027-07-01T23:59"]) {
      expect(isoToDublinLocal(dublinLocalToIso(s) as string)).toBe(s);
    }
    expect(dublinLocalToIso("26/12/2026 09:00")).toBeNull();
    expect(dublinLocalToIso("")).toBeNull();
    expect(isoToDublinLocal("nope")).toBe("");
  });

  it("a schedule must be in the future", () => {
    const now = Date.parse("2026-12-20T10:00:00Z");
    expect(scheduleProblem("2026-12-26T09:00", now)).toBe("");
    expect(scheduleProblem("2026-12-19T09:00", now)).not.toBe("");
    expect(scheduleProblem("", now)).not.toBe("");
  });

  it("works out the status of an issue", () => {
    const now = Date.parse("2026-12-20T10:00:00Z");
    expect(issueStatus({ published: false }, now)).toBe("draft");
    expect(issueStatus({ published: false, review_status: "ready" }, now)).toBe("ready");
    expect(issueStatus({ published: false, review_status: "approved" }, now)).toBe("approved");
    expect(issueStatus({ published: true }, now)).toBe("live");
    expect(issueStatus({ published: true, publish_at: "2026-12-26T09:00:00Z" }, now)).toBe("scheduled");
    expect(issueStatus({ published: true, publish_at: "2026-12-01T09:00:00Z" }, now)).toBe("live");
    expect(issueStatus({ published: true, preview_only: true }, now)).toBe("preview");
    expect(issueStatus(null, now)).toBe("draft");
  });

  it("a second person must approve, the founder can approve their own", () => {
    const issue = { review_status: "ready", review_requested_by: "u1" };
    expect(canApprove(issue, { id: "u1" }).ok).toBe(false);
    expect(canApprove(issue, { id: "u2" }).ok).toBe(true);
    expect(canApprove(issue, { id: "u1", isFounder: true }).ok).toBe(true);
    expect(canApprove({ review_status: "draft" }, { id: "u2" }).ok).toBe(false);
    expect(canApprove({ review_status: "ready", published: true }, { id: "u2" }).ok).toBe(false);
  });

  it("publishing needs approval, no errors, and not preview only", () => {
    const approved = { review_status: "approved" };
    expect(canPublish(approved, { id: "u2" }, []).ok).toBe(true);
    expect(canPublish({ review_status: "draft" }, { id: "u2" }, []).ok).toBe(false);
    expect(canPublish({ review_status: "draft" }, { id: "f", isFounder: true }, []).ok).toBe(true);
    expect(canPublish(approved, { id: "u2" }, [{ level: "error" }]).ok).toBe(false);
    expect(canPublish(approved, { id: "u2" }, [{ level: "warn" }]).ok).toBe(true);
    expect(canPublish({ review_status: "approved", preview_only: true }, { id: "f", isFounder: true }, []).ok).toBe(false);
  });
});

describe("templates", () => {
  it("ships the ten named templates and the founder letter", () => {
    const names = (TEMPLATES as any[]).map((t) => t.name);
    for (const n of [
      "Weekly standard", "Magazine feature", "Episode", "Wrapped", "Campus roundup",
      "Money moves special", "Partner spotlight", "Coach spotlight", "Q and A", "Event guide", "Letter from the founder",
    ]) expect(names, n).toContain(n);
  });

  it("every template is built only from known blocks and covers, and has no dashes", () => {
    for (const t of TEMPLATES as any[]) {
      expect(templateProblems(t), t.slug).toEqual([]);
      expect(hasDash(JSON.stringify(t)), t.slug).toBe(false);
      expect(templateBySlug(t.slug)).toBe(t);
    }
  });

  it("an instantiated template gets fresh unique ids each time", () => {
    const t = templateBySlug("magazine-feature");
    const a = instantiateTemplate(t);
    const b = instantiateTemplate(t);
    const ids = (l: any) => l.pages.map((p: any) => p.id);
    expect(new Set(ids(a)).size).toBe(a.pages.length);
    expect(ids(a)).not.toEqual(ids(b));
    expect(a.pages.length).toBeGreaterThan(0);
  });

  it("a layout turns into a template and back without ids leaking", () => {
    const l = instantiateTemplate(templateBySlug("weekly-standard"));
    const tpl = templateFromLayout(l);
    expect(JSON.stringify(tpl)).not.toContain(l.pages[0].id);
    expect(instantiateTemplate(tpl).pages).toHaveLength(l.pages.length);
  });

  it("every page preset makes a page the cleaners accept", () => {
    for (const p of PAGE_PRESETS as any[]) {
      const page = p.make();
      expect(["cover", "blocks"], p.key).toContain(page.kind);
      const l = normaliseLayout({ pages: [{ ...page, id: "x" }] }, { keepEmpty: true });
      expect(l.pages.length, p.key).toBe(1);
    }
  });
});

describe("checks before publishing", () => {
  const cover = (over: any = {}) => ({ id: "c", kind: "cover", title: "Back in the swing", layout: "hero", photos: [photo(1)], ...over });
  const blocks = (list: any[]) => ({ id: "b", kind: "blocks", blocks: list });
  const codes = (layout: any) => validateLayout(layout).map((p: any) => p.code);

  it("a good small issue has no errors", () => {
    const layout = { pages: [cover(), blocks([{ type: "headline", text: "A good week", id: "h" }, { type: "paragraph", text: "Short and clear.", id: "p" }])] };
    expect(problemCounts(validateLayout(layout)).errors).toBe(0);
  });

  it("flags no pages, a missing cover title and an empty blocks page", () => {
    expect(codes({ pages: [] })).toContain("no-pages");
    expect(codes({ pages: [cover({ title: "" })] })).toContain("cover-title");
    expect(codes({ pages: [cover(), blocks([])] })).toContain("empty-page");
  });

  it("flags dashes and template text as errors", () => {
    expect(codes({ pages: [cover({ title: "Back in the swing, a new term" }), blocks([{ type: "paragraph", text: "Open — and ready", id: "p" }])] })).toContain("dash");
    expect(codes({ pages: [cover(), blocks([{ type: "headline", text: "Your headline here", id: "h" }])] })).toContain("placeholder");
  });

  it("flags a button that goes nowhere and a poll with one answer", () => {
    const out = codes({ pages: [cover(), blocks([{ type: "button", label: "Go", id: "b" }, { type: "poll", question: "Q?", options: ["one"], id: "q" }])] });
    expect(out.some((c: string) => c === "button-nowhere" || c === "block-empty")).toBe(true);
    expect(out.some((c: string) => c === "poll-options" || c === "block-empty")).toBe(true);
  });

  it("warns, but does not block, about missing alt text and credit", () => {
    const out = validateLayout({ pages: [cover({ photos: [{ url: "https://example.test/a.jpg" }] })] });
    expect(out.some((p: any) => p.code === "alt" && p.level === "warn")).toBe(true);
    expect(out.some((p: any) => p.code === "credit" && p.level === "warn")).toBe(true);
  });

  it("warns about empty photo places on a cover", () => {
    expect(codes({ pages: [cover({ layout: "grid-4", photos: [photo(1)] })] })).toContain("empty-slots");
  });

  it("lists errors before warnings", () => {
    const out = validateLayout({ pages: [cover({ title: "", photos: [{ url: "https://example.test/a.jpg" }] })] });
    const firstWarn = out.findIndex((p: any) => p.level === "warn");
    const lastError = out.map((p: any) => p.level).lastIndexOf("error");
    if (firstWarn >= 0 && lastError >= 0) expect(lastError).toBeLessThan(firstWarn);
  });

  it("text helpers", () => {
    expect(isHttps("https://example.test")).toBe(true);
    expect(isHttps("http://example.test")).toBe(false);
    expect(hasDash("a - b")).toBe(true);
    expect(hasDash("a-b")).toBe(false);
  });
});
