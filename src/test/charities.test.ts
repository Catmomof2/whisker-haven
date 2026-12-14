import { describe, expect, it } from "vitest";
import { ANIMAL_CHARITIES, isSafeDonateUrl } from "@/lib/charities";

describe("animal charities", () => {
  it("lists animal charities with https donation links", () => {
    expect(ANIMAL_CHARITIES.length).toBeGreaterThan(0);
    for (const charity of ANIMAL_CHARITIES) {
      expect(charity.name.length).toBeGreaterThan(0);
      expect(isSafeDonateUrl(charity.donateUrl)).toBe(true);
    }
  });

  it("has no duplicate donation links", () => {
    const urls = ANIMAL_CHARITIES.map((c) => c.donateUrl);
    expect(new Set(urls).size).toBe(urls.length);
  });
});

describe("isSafeDonateUrl", () => {
  it("accepts https links", () => {
    expect(isSafeDonateUrl("https://example.org/donate")).toBe(true);
  });

  it("rejects http, javascript, and junk", () => {
    expect(isSafeDonateUrl("http://example.org/donate")).toBe(false);
    expect(isSafeDonateUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeDonateUrl("not a url")).toBe(false);
    expect(isSafeDonateUrl("")).toBe(false);
  });
});
