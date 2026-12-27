import { describe, expect, it } from "vitest";

import { DATA } from "@/lib/growth/data";
import { ALL_PAGES, find, MAIN_MODULES, MODULES, place } from "@/lib/growth/nav";

describe("navigation architecture", () => {
  it("has exactly two main modules and one shared System Health area", () => {
    expect(MAIN_MODULES.map((m) => m.name)).toEqual([
      "Global SEO & Revenue Intelligence",
      "Autonomous Global Lead Generation",
    ]);
    expect(MODULES.filter((m) => m.shared).map((m) => m.name)).toEqual(["System Health & Operations"]);
  });

  it("has every submodule and page from the brief", () => {
    const count = (id: string) => MODULES.find((m) => m.id === id)!.subs.map((s) => s.pages.length);
    expect(count("seo")).toEqual([5, 6, 5, 7, 6, 5, 5, 6, 3]);
    expect(count("leads")).toEqual([5, 5, 5, 4, 5, 6, 6]);
    expect(count("ops")).toEqual([8]);
  });

  it("never repeats a page, and gives every page its own sub-pages", () => {
    const names = ALL_PAGES.map((x) => x.page.name);
    expect(new Set(names).size).toBe(names.length);
    for (const { page } of ALL_PAGES) {
      expect(page.subs.length).toBeGreaterThanOrEqual(3);
      expect(new Set(page.subs.map((s) => s.id)).size).toBe(page.subs.length);
      for (const s of page.subs) expect(DATA[s.data], `${page.name} / ${s.name}`).toBeDefined();
    }
  });

  it("opens the first page and sub-page when only a module or submodule is chosen", () => {
    expect(place("leads")).toEqual({
      m: "leads",
      s: "global-business-discovery",
      p: "business-discovery-overview",
      v: "discovery-summary",
    });
    expect(find(place("seo", "buyer-keyword-intelligence", "keyword-discovery"))?.page.subs.map((s) => s.name)).toEqual([
      "Keyword Overview",
      "Keyword Results",
      "Keyword Details",
      "Search Intent Details",
      "Country & Language Breakdown",
      "Keyword History",
      "Related Opportunities",
    ]);
    expect(find({ m: "seo", s: "nope", p: "x", v: "y" })).toBeUndefined();
  });
});

describe("AYRA's face", () => {
  it("opens her mouth on vowels, rounds it on other letters and closes it on pauses", async () => {
    const { mouthFor } = await import("@/components/growth/ayra");
    expect(["a", "E", "i"].map(mouthFor)).toEqual(["ah", "ah", "ah"]);
    expect(["o", "t", "r"].map(mouthFor)).toEqual(["oh", "oh", "oh"]);
    expect([" ", "m", ".", ""].map(mouthFor)).toEqual(["closed", "closed", "closed", "closed"]);
  });
});

describe("spreadsheet export", () => {
  it("quotes values that hold commas, quotes or line breaks", async () => {
    const { toCsv } = await import("@/lib/growth/export");
    expect(toCsv(["Name", "Note"], [["Acme, Inc", 'said "hi"'], ["Plain", "ok"]])).toBe(
      'Name,Note\r\n"Acme, Inc","said ""hi"""\r\nPlain,ok',
    );
  });
});
