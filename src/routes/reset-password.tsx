import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { isRecoveryRedirect } from "@/lib/auth-flow";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Whisker Haven" },
      { name: "description", content: "Choose a new password to restore access to your rescue staff account." },
      { property: "og:title", content: "Choose a new password — Whisker Haven" },
      { property: "og:description", content: "Choose a new password to restore access to your rescue staff account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [checking, setChecking] = useState(true);
  const [validLink, setValidLink] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let completed = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    function showInvalidLink() {
      if (!active || completed) return;
      completed = true;
      setError("This recovery link has expired or already been used. Request a new link to continue.");
      setChecking(false);
    }

    async function checkRecoverySession() {
      const { data, error: authError } = await supabase.auth.getUser();
      if (!active || completed || authError || !data.user) return;
      completed = true;
      if (timeout) clearTimeout(timeout);
      setValidLink(true);
      setChecking(false);
    }

    if (!isRecoveryRedirect(window.location.hash)) {
      if (active) {
        completed = true;
        setError("This recovery link is invalid or incomplete. Request a new link to continue.");
        setChecking(false);
      }
      return;
    }

    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") void checkRecoverySession();
    });
    void checkRecoverySession();
    timeout = setTimeout(showInvalidLink, 4000);

    return () => {
      active = false;
      if (timeout) clearTimeout(timeout);
      data.subscription.unsubscribe();
    };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError("The passwords don’t match. Please enter them again.");
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setBusy(false);
      return;
    }
    queryClient.clear();
    const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
    if (signOutError) await supabase.auth.signOut();
    await navigate({ to: "/auth", search: { reset: true }, replace: true });
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-background px-6 py-10">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-semibold">Choose a new password</h1>
        {checking ? (
          <p role="status" className="mt-5 text-sm text-muted-foreground">Checking your recovery link…</p>
        ) : validLink ? (
          <>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Use at least 8 characters. After saving, you’ll sign in again with your new password.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label className="block text-sm font-semibold">
                New password
                <input
                  aria-label="New password"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm font-normal"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              <label className="block text-sm font-semibold">
                Confirm new password
                <input
                  aria-label="Confirm new password"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm font-normal"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                />
              </label>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={busy} className="w-full rounded-xl py-3.5 font-bold">
                {busy ? "Updating password…" : "Update password"}
              </Button>
            </form>
          </>
        ) : (
          <div className="mt-5">
            <p role="alert" className="text-sm leading-6 text-destructive">{error}</p>
            <Link to="/forgot-password" className="mt-5 inline-flex w-full justify-center rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground">
              Request a new link
            </Link>
          </div>
        )}
      </div>
      <Link to="/auth" search={{}} className="mt-6 text-center text-sm font-semibold text-primary">Back to sign-in</Link>
    </main>
  );
}
