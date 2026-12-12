import { describe, expect, it } from "vitest";
import { daysWaiting, groupBondedPairs, rankByLongestWaiting, waitingLabel } from "@/lib/spotlight";

const today = new Date("2026-12-12T12:00:00Z");
const cat = (id: string, intake_date: string | null, bonded_with_id: string | null = null) => ({
  id,
  name: id,
  intake_date,
  bonded_with_id,
});

describe("daysWaiting", () => {
  it("counts whole days from intake to today", () => {
    expect(daysWaiting("2026-12-12", today)).toBe(0);
    expect(daysWaiting("2026-12-11", today)).toBe(1);
    expect(daysWaiting("2026-06-02", today)).toBe(193);
  });
  it("returns null for missing or invalid dates and never goes negative", () => {
    expect(daysWaiting(null, today)).toBeNull();
    expect(daysWaiting("", today)).toBeNull();
    expect(daysWaiting("not-a-date", today)).toBeNull();
    expect(daysWaiting("2027-01-01", today)).toBe(0);
  });
  it("labels waits in plain words", () => {
    expect(waitingLabel(null)).toBeNull();
    expect(waitingLabel(0)).toBe("Waiting since today");
    expect(waitingLabel(1)).toBe("Waiting 1 day");
    expect(waitingLabel(194)).toBe("Waiting 194 days");
  });
});

describe("groupBondedPairs", () => {
  it("groups a symmetric pair once, with the longer wait", () => {
    const units = groupBondedPairs(
      [
        cat("milo", "2026-06-01", "otis"),
        cat("otis", "2026-09-01", "milo"),
        cat("solo", "2026-12-01"),
      ],
      today,
    );
    expect(units).toHaveLength(2);
    const pair = units.find((u) => u.isPair)!;
    expect(pair.cats.map((c) => c.id)).toEqual(["milo", "otis"]);
    expect(pair.daysWaiting).toBe(daysWaiting("2026-06-01", today));
  });
  it("groups a one-sided link and ignores self/missing partners", () => {
    const units = groupBondedPairs(
      [
        cat("a", "2026-11-01", "b"),
        cat("b", "2026-11-02"),
        cat("c", "2026-11-03", "c"),
        cat("d", "2026-11-04", "gone"),
      ],
      today,
    );
    expect(units.filter((u) => u.isPair)).toHaveLength(1);
    expect(units).toHaveLength(3);
  });
  it("handles cats with no intake date", () => {
    const [unit] = groupBondedPairs([cat("a", null)], today);
    expect(unit!.daysWaiting).toBeNull();
  });
});

describe("rankByLongestWaiting", () => {
  it("puts the longest wait first and unknown waits last", () => {
    const units = groupBondedPairs(
      [cat("new", "2026-12-10"), cat("unknown", null), cat("old", "2026-03-01")],
      today,
    );
    expect(rankByLongestWaiting(units).map((u) => u.cats[0]!.id)).toEqual([
      "old",
      "new",
      "unknown",
    ]);
    // Original order is untouched.
    expect(units.map((u) => u.cats[0]!.id)).toEqual(["new", "unknown", "old"]);
  });
});
