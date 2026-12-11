import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { resetPasswordUrl } from "@/lib/auth-flow";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — Whisker Haven" },
      { name: "description", content: "Request a secure password recovery link for your rescue staff account." },
      { property: "og:title", content: "Reset your password — Whisker Haven" },
      { property: "og:description", content: "Request a secure password recovery link for your rescue staff account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: resetPasswordUrl(),
    });
    setBusy(false);
    if (resetError) {
      setError("We couldn’t send a recovery email right now. Please wait a moment and try again.");
      return;
    }
    setSent(true);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-background px-6 py-10">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
          <MailCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-semibold">Recover your account</h1>
        {sent ? (
          <div className="mt-5 space-y-4" role="status">
            <p className="text-sm leading-6 text-muted-foreground">
              If an account exists for <span className="font-semibold text-foreground">{email.trim()}</span>, a password recovery link is on its way.
            </p>
            <p className="text-sm leading-6 text-muted-foreground">Check your spam folder too. The link will take you to a page where you can choose a new password.</p>
            <Button type="button" variant="outline" className="w-full" onClick={() => setSent(false)}>
              Use a different email
            </Button>
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Enter your staff account email and we’ll send you a secure recovery link.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label className="block text-sm font-semibold" htmlFor="recovery-email">Email address</label>
              <input
                id="recovery-email"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm"
                type="email"
                required
                autoComplete="email"
                autoFocus
                placeholder="you@rescue.org"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={busy} className="w-full rounded-xl py-3.5 font-bold">
                {busy ? "Sending…" : "Send recovery link"}
              </Button>
            </form>
          </>
        )}
      </div>
      <Link to="/auth" search={{}} className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-primary">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to sign-in
      </Link>
    </main>
  );
}
