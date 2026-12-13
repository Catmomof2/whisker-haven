import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { submitApplication } from "@/lib/shelter.functions";

export type ApplyCat = { id: string; name: string };

/**
 * Adoption application for one cat, or for a bonded pair together.
 * A pair submits one application per cat (same applicant details, message
 * noting the pair) so staff see both — and if the second fails, the
 * applicant is told plainly that only the first went through.
 */
export function AdoptionApplyForm({
  slug,
  cats,
  onClose,
  onSent,
}: {
  slug: string;
  cats: ApplyCat[];
  onClose: () => void;
  onSent?: (email: string) => void;
}) {
  const submit = useServerFn(submitApplication);
  const [f, setF] = useState({
    applicant_name: "",
    email: "",
    phone: "",
    home_type: "",
    other_pets: "",
    message: "",
  });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [partial, setPartial] = useState<string | null>(null);
  const set =
    (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setF({ ...f, [k]: e.target.value });
  const input = "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm";
  const names = cats.map((c) => c.name).join(" & ");
  const isPair = cats.length > 1;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setPartial(null);
    const message = isPair
      ? `[Bonded pair application for ${names} — please keep them together]\n\n${f.message}`.slice(
          0,
          2000,
        )
      : f.message;
    let sent = 0;
    try {
      for (const cat of cats) {
        await submit({ data: { ...f, message, slug, cat_id: cat.id } });
        sent += 1;
      }
      setDone(true);
      onSent?.(f.email);
    } catch {
      if (sent > 0) {
        const missed = cats
          .slice(sent)
          .map((c) => c.name)
          .join(" & ");
        const note = `Your application for ${cats[0]?.name} went through, but the one for ${missed} didn't. Please contact the rescue about ${missed} and mention ${names} are a bonded pair who need to stay together.`;
        setPartial(note);
        toast.error(note);
      } else {
        toast.error("Couldn't send your application. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-card p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold">Apply for {names}</h3>
          <Button onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </Button>
        </div>
        {done ? (
          <div className="space-y-4 text-sm">
            <p>
              Thank you! Our team has your application{isPair ? ` for ${names}, together` : ""} and
              will be in touch soon.
            </p>
            <Button
              onClick={onClose}
              className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground"
            >
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={send} className="space-y-3">
            {isPair && (
              <p className="rounded-xl bg-warm p-3 text-sm font-semibold">
                {names} are a bonded pair, so this application is for both of them together.
              </p>
            )}
            {partial && (
              <p className="rounded-xl bg-intake p-3 text-sm font-semibold text-intake-foreground">
                {partial}
              </p>
            )}
            <input
              className={input}
              required
              placeholder="Your name"
              value={f.applicant_name}
              onChange={set("applicant_name")}
            />
            <input
              className={input}
              required
              type="email"
              placeholder="Email"
              value={f.email}
              onChange={set("email")}
            />
            <input className={input} placeholder="Phone" value={f.phone} onChange={set("phone")} />
            <input
              className={input}
              placeholder="Home type (house, apartment…)"
              value={f.home_type}
              onChange={set("home_type")}
            />
            <input
              className={input}
              placeholder="Other pets at home"
              value={f.other_pets}
              onChange={set("other_pets")}
            />
            <textarea
              className={input}
              rows={3}
              placeholder={`Why ${names}?`}
              value={f.message}
              onChange={set("message")}
            />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your details go to this rescue to review your application and contact you.
              {" "}<Link to="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Read the privacy notice (opens in a new tab)</Link>.
            </p>
            <Button
              disabled={busy}
              className="w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
            >
              {busy ? "Sending…" : isPair ? "Send application for both" : "Send application"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
