import { z } from "zod";

export const rescueDetailsSchema = z.object({
  name: z.string().trim().min(1).max(100),
  location: z.string().trim().max(200),
  contact_phone: z.string().trim().max(40),
  adoption_heading: z.string().trim().min(1).max(160),
  adoption_intro: z.string().trim().max(2000),
  adoption_process: z.string().trim().max(4000),
});

export function requireRescueOwner(role: string) {
  if (role !== "owner") throw new Error("Only the rescue owner can edit shelter details");
}
export const MAX_OPEN_INVITES = 10;

/** Why a new staff invitation must not be sent, or null when it may. */
export function inviteBlockReason(email: string, openInviteEmails: string[], memberEmails: string[]): string | null {
  const e = email.trim().toLowerCase();
  if (memberEmails.some((m) => m.toLowerCase() === e)) return "This person is already on your team";
  if (openInviteEmails.some((i) => i.toLowerCase() === e)) return "An invitation for this email is already pending";
  if (openInviteEmails.length >= MAX_OPEN_INVITES) return `A rescue can have at most ${MAX_OPEN_INVITES} pending invitations`;
  return null;
}
