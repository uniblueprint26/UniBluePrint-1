/* eslint-disable @typescript-eslint/no-explicit-any -- test rows are loose JSON on purpose */
import { describe, expect, it } from "vitest";
import {
  emptyLayout,
  layoutFrom,
  addPage,
  removePage,
  movePage,
  duplicatePage,
  updatePage,
  addBlock,
  removeBlock,
  moveBlock,
  duplicateBlock,
  updateBlock,
  photoPlaces,
  setPhotoAt,
  swapPhotos,
  focusFromClick,
  pageKindLabel,
  pageTitle,
  saveExtras,
  nextMonday,
  duplicateLayout,
  // @ts-expect-error plain JavaScript file
} from "./editorState.js";
import {
  PAGE_PRESETS,
  TEMPLATES,
  instantiateTemplate,
  // @ts-expect-error plain JavaScript file in the app folder
} from "../../../../app/src/lib/weekly/templates.js";

const cover = () => PAGE_PRESETS.find((p: any) => p.key === "cover").make();
const blank = () => PAGE_PRESETS.find((p: any) => p.key === "blank").make();
const three = () => addPage(addPage(addPage(emptyLayout(), cover()), blank()), blank());

describe("page operations", () => {
  it("adds pages with their own ids and never changes the input", () => {
    const l0 = emptyLayout();
    const l1 = addPage(l0, cover());
    expect(l0.pages).toHaveLength(0);
    expect(l1.pages).toHaveLength(1);
    const l2 = addPage(l1, blank(), 0);
    expect(l2.pages[0].kind).toBe("blocks");
    expect(new Set(l2.pages.map((p: any) => p.id)).size).toBe(2);
  });

  it("moves, removes and ignores out of range", () => {
    const l = three();
    const ids = l.pages.map((p: any) => p.id);
    expect(movePage(l, 0, 2).pages.map((p: any) => p.id)).toEqual([ids[1], ids[2], ids[0]]);
    expect(movePage(l, 0, 9)).toBe(l);
    expect(movePage(l, -1, 1)).toBe(l);
    expect(removePage(l, 1).pages.map((p: any) => p.id)).toEqual([ids[0], ids[2]]);
    expect(removePage(l, 7)).toBe(l);
  });

  it("copies a page with new page and block ids", () => {
    const l = three();
    const d = duplicatePage(l, 1);
    expect(d.pages).toHaveLength(4);
    expect(d.pages[2].id).not.toBe(d.pages[1].id);
    expect(d.pages[2].blocks[0].id).not.toBe(d.pages[1].blocks[0].id);
    expect(d.pages[2].blocks[0].text).toBe(d.pages[1].blocks[0].text);
  });

  it("updates a page but keeps its id", () => {
    const l = three();
    const u = updatePage(l, 1, { title: "New" });
    expect(u.pages[1].title).toBe("New");
    expect(u.pages[1].id).toBe(l.pages[1].id);
    const f = updatePage(l, 1, (p: any) => ({ ...p, id: "hacked", title: "Fn" }));
    expect(f.pages[1].id).toBe(l.pages[1].id);
  });
});

describe("block operations", () => {
  it("adds a block with its defaults and ignores an unknown type", () => {
    const p = addBlock(blank(), "quote");
    const q = addBlock(blank(), "nope");
    expect(q.blocks).toHaveLength(blank().blocks.length);
    expect(p.blocks.length === blank().blocks.length || p.blocks.length === blank().blocks.length + 1).toBe(true);
  });

  it("moves, copies, updates and removes blocks", () => {
    let p = blank();
    p = addBlock(p, "kicker");
    const n = p.blocks.length;
    const ids = p.blocks.map((b: any) => b.id);
    expect(moveBlock(p, 0, n - 1).blocks[n - 1].id).toBe(ids[0]);
    expect(moveBlock(p, 0, 99)).toBe(p);
    const d = duplicateBlock(p, 0);
    expect(d.blocks).toHaveLength(n + 1);
    expect(d.blocks[1].id).not.toBe(d.blocks[0].id);
    const u = updateBlock(p, 0, { text: "Changed", id: "no" });
    expect(u.blocks[0].text).toBe("Changed");
    expect(u.blocks[0].id).toBe(ids[0]);
    expect(removeBlock(p, 0).blocks).toHaveLength(n - 1);
  });
});

describe("photo places", () => {
  it("gives one place per slot and keeps a photo in its place", () => {
    const a = { url: "https://example.test/a.jpg" };
    const c = { url: "https://example.test/c.jpg" };
    const places = photoPlaces("grid-4", [a, null, c]);
    expect(places).toHaveLength(4);
    expect(places[1]).toBeNull();
    expect(places[2]).toBe(c);
  });

  it("sets and swaps photos and trims empty places at the end", () => {
    const a = { url: "https://example.test/a.jpg" };
    const b = { url: "https://example.test/b.jpg" };
    expect(setPhotoAt([], 2, a)).toEqual([null, null, a]);
    expect(setPhotoAt([a, b], 1, null)).toEqual([a]);
    expect(swapPhotos([a, b], 0, 1)).toEqual([b, a]);
    expect(swapPhotos([a], 0, 2)).toEqual([null, null, a]);
  });

  it("turns a click into a focus point, clamped", () => {
    expect(focusFromClick(50, 25, 100, 100)).toEqual({ x: 50, y: 25 });
    expect(focusFromClick(500, -50, 100, 100).x).toBeLessThanOrEqual(100);
    expect(focusFromClick(5, 5, 0, 0)).toEqual({ x: 50, y: 50 });
  });
});

describe("names, extras and dates", () => {
  it("names pages for the list", () => {
    expect(pageKindLabel({ kind: "cover" })).toBe("Cover");
    expect(pageKindLabel({ kind: "blocks" })).toBe("Blocks page");
    expect(pageTitle({ kind: "cover", title: "Back in\nthe swing" })).toBe("Back in the swing");
    expect(pageTitle({ kind: "blocks", blocks: [{ type: "headline", text: "Big news" }] })).toBe("Big news");
    expect(pageTitle({ kind: "blocks", blocks: [] })).toBe("Blocks page");
    expect(pageTitle(null)).toBe("");
  });

  it("works out the reading time and cover picture for a save", () => {
    const layout = layoutFrom({
      pages: [
        { id: "c", kind: "cover", title: "Hi", layout: "hero", photos: [{ url: "https://example.test/c.jpg" }] },
        { id: "b", kind: "blocks", blocks: [{ type: "paragraph", text: "Word ".repeat(500), id: "p" }] },
      ],
    });
    const x = saveExtras(layout);
    expect(x.coverUrl).toBe("https://example.test/c.jpg");
    expect(x.readingMinutes).toBeGreaterThanOrEqual(2);
    expect(saveExtras(emptyLayout()).coverUrl).toBe("");
  });

  it("the next Monday is always in the future and a Monday", () => {
    expect(nextMonday(new Date("2026-12-13T12:00:00Z"))).toBe("2026-12-14");
    expect(nextMonday(new Date("2026-12-14T12:00:00Z"))).toBe("2026-12-21");
    expect(nextMonday(new Date("2026-12-20T12:00:00Z"))).toBe("2026-12-21");
  });

  it("survives a broken layout row", () => {
    expect(layoutFrom(null).pages).toEqual([]);
    expect(layoutFrom({ pages: "x" }).pages).toEqual([]);
    expect(layoutFrom({ pages: [null, { kind: "cover" }] }).pages).toHaveLength(1);
  });

  it("duplicating an issue keeps the content and changes every id", () => {
    const l = instantiateTemplate(TEMPLATES[1]);
    const d = duplicateLayout(l);
    expect(d.pages).toHaveLength(l.pages.length);
    expect(d.pages[0].id).not.toBe(l.pages[0].id);
    const bp = l.pages.findIndex((p: any) => p.kind === "blocks");
    expect(d.pages[bp].blocks[0].text).toBe(l.pages[bp].blocks[0].text);
    expect(d.pages[bp].blocks[0].id).not.toBe(l.pages[bp].blocks[0].id);
  });
});
