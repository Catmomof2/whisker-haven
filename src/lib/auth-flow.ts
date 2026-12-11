export const PUBLIC_APP_ORIGIN = "https://purrposeful-shelter-hub.lovable.app";

export function confirmationUrl(invite?: string) {
  const url = new URL("/auth/confirm", PUBLIC_APP_ORIGIN);
  if (invite) url.searchParams.set("invite", invite);
  return url.href;
}

export function resetPasswordUrl() {
  return new URL("/reset-password", PUBLIC_APP_ORIGIN).href;
}

export function isRecoveryRedirect(hash: string) {
  return new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery";
}
