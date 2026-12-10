import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireStaff } from "@/lib/staff";
import { confirmationUrl } from "@/lib/auth-flow";
import { rescueDetailsSchema, requireRescueOwner } from "@/lib/rescue-admin";

export const saveRescueDetails = createServerFn({ method: "POST" }).middleware([requireStaff])
  .inputValidator((d) => rescueDetailsSchema.parse(d))
  .handler(async ({ data, context }) => {
    requireRescueOwner(context.shelterRole);
    const { data: saved, error } = await context.supabase.from("shelters").update(data).eq("id", context.shelterId).select("id").single();
    if (error || !saved) throw new Error("Could not save rescue details");
    return { ok: true };
  });

export const getRescue = createServerFn({ method: "GET" }).middleware([requireStaff]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("shelters").select("*").eq("id", context.shelterId).single();
  if (error || !data) throw new Error("Could not load rescue");
  return { ...data, role: context.shelterRole };
});
export const getTeam = createServerFn({ method: "GET" }).middleware([requireStaff]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("shelter_members").select("id,email,role").eq("shelter_id", context.shelterId);
  if (error) throw new Error("Could not load staff");
  return data ?? [];
});
const MAX_OPEN_INVITES = 10;
export const inviteStaff = createServerFn({ method: "POST" }).middleware([requireStaff])
  .inputValidator((d) => z.object({ email: z.string().trim().email().max(200) }).parse(d))
  .handler(async ({ data, context }) => {
    if (context.shelterRole !== "owner") throw new Error("Only the rescue owner can invite staff");
    const email = data.email.toLowerCase();
    // Bound outbound invitation email: no duplicates for open invites or existing staff, and a cap on open invites per rescue.
    const now = new Date().toISOString();
    const { data: open, error: openError } = await context.supabase.from("shelter_invites").select("email").eq("shelter_id", context.shelterId).is("used_at", null).gt("expires_at", now);
    if (openError) throw new Error("Could not create invitation");
    if ((open ?? []).some((i) => i.email.toLowerCase() === email)) throw new Error("An invitation for this email is already pending");
    if ((open ?? []).length >= MAX_OPEN_INVITES) throw new Error(`A rescue can have at most ${MAX_OPEN_INVITES} pending invitations`);
    const { data: member } = await context.supabase.from("shelter_members").select("id").eq("shelter_id", context.shelterId).ilike("email", email).maybeSingle();
    if (member) throw new Error("This person is already on your team");
    const { data: invite, error } = await context.supabase.from("shelter_invites").insert({ shelter_id: context.shelterId, email }).select("token").single();
    if (error || !invite) throw new Error("Could not create invitation");
    // Use managed auth email so no unverified sender domain or temporary password is needed.
    const { publicClient } = await import("@/lib/public-client.server");
    const { error: sendError } = await publicClient().auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, emailRedirectTo: confirmationUrl(invite.token), data: { invite_token: invite.token } },
    });
    return { ...invite, emailSent: !sendError, emailError: sendError?.message ?? null };
  });
export const removeStaff = createServerFn({ method: "POST" }).middleware([requireStaff])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("remove_shelter_staff", { _member: data.id });
    if (error) throw new Error("Could not remove staff");
    return { ok: true };
  });