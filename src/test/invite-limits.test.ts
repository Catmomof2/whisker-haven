import { describe, it, expect } from "vitest";
import { inviteBlockReason, MAX_OPEN_INVITES } from "@/lib/rescue-admin";

describe("staff invitation limits", () => {
  it("allows a new address", () => {
    expect(inviteBlockReason("new@x.org", ["a@x.org"], ["owner@x.org"])).toBeNull();
  });
  it("blocks a duplicate open invite, ignoring case", () => {
    expect(inviteBlockReason("A@X.org", ["a@x.org"], [])).toMatch(/already pending/);
  });
  it("blocks someone already on the team", () => {
    expect(inviteBlockReason("Staff@x.org", [], ["staff@x.org"])).toMatch(/already on your team/);
  });
  it("allows the 10th open invite but blocks the 11th", () => {
    const nine = Array.from({ length: 9 }, (_, i) => `p${i}@x.org`);
    expect(inviteBlockReason("n@x.org", nine, [])).toBeNull();
    expect(inviteBlockReason("n@x.org", [...nine, "p9@x.org"], [])).toMatch(/at most 10/);
    expect(MAX_OPEN_INVITES).toBe(10);
  });
});
