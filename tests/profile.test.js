import { describe, it, expect } from "vitest";
import { PROJECTS, STATS } from "../src/data/profile.js";
import { computeCardSpan } from "../src/lib/layout.js";

function spanValue(cls) {
  const m = /md:col-span-(\d+)/.exec(cls);
  return m ? Number(m[1]) : 0;
}

describe("profile data & ProjectGallery grid math", () => {
  it("derives STATS dynamically from PROJECTS", () => {
    const projectsStat = STATS.find((s) => s.label === "Featured projects");
    const npmStat = STATS.find((s) => s.label === "npm packages");
    const extStat = STATS.find((s) => s.label === "Chrome extension");

    expect(projectsStat?.value).toBe(String(PROJECTS.length));
    expect(npmStat?.value).toBe(String(PROJECTS.filter((p) => p.group === "npm").length));
    expect(extStat?.value).toBe(String(PROJECTS.filter((p) => p.group === "extension").length));
  });

  it("includes RelayBox data layer and Planner flagship project", () => {
    const relaybox = PROJECTS.find((p) => p.title === "RelayBox");
    expect(relaybox?.layers).toContain("data");

    const planner = PROJECTS.find((p) => p.title.includes("Planner"));
    expect(planner).toBeDefined();
    expect(planner?.caseStudy).toBeDefined();
  });

  it("computes desktop grid rows that always sum cleanly to 12 columns", () => {
    for (const total of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      for (const isUnfiltered of [true, false]) {
        let rowSum = 0;
        for (let idx = 0; idx < total; idx += 1) {
          rowSum += spanValue(computeCardSpan(idx, total, isUnfiltered));
          if (rowSum === 12) rowSum = 0;
          expect(rowSum).toBeLessThan(12);
        }
        expect(rowSum).toBe(0);
      }
    }
  });
});
