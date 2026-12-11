import { describe, expect, it } from "vitest";
import { confirmationUrl, isRecoveryRedirect, resetPasswordUrl } from "@/lib/auth-flow";

describe("Email confirmation destinations", () => {
  it("returns rescue signup to the public confirmation page", () => {
    expect(confirmationUrl()).toBe("https://purrposeful-shelter-hub.lovable.app/auth/confirm");
  });
  it("preserves the staff invitation during confirmation", () => {
    const token = "11111111-1111-4111-8111-111111111111";
    expect(new URL(confirmationUrl(token)).searchParams.get("invite")).toBe(token);
  });
});

describe("Password recovery", () => {
  it("returns recovery emails to the public reset-password page", () => {
    expect(resetPasswordUrl()).toBe("https://purrposeful-shelter-hub.lovable.app/reset-password");
  });

  it("accepts only a recovery link fragment", () => {
    expect(isRecoveryRedirect("#access_token=token&type=recovery")).toBe(true);
    expect(isRecoveryRedirect("#access_token=token&type=signup")).toBe(false);
    expect(isRecoveryRedirect("#access_token=token")).toBe(false);
    expect(isRecoveryRedirect("")).toBe(false);
  });
});