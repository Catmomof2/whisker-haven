import { useEffect, useState } from "react";
import { ExternalLink, HandHeart, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ANIMAL_CHARITIES,
  CHARITY_LOOKUP_URL,
  isSafeDonateUrl,
  loadCustomCharities,
  saveCustomCharities,
  type Charity,
} from "@/lib/charities";

/**
 * Donate button + picker. Anyone using the app can give to a listed
 * animal charity or add any charity of their own. Every Donate link
 * opens the charity's own official donation page in a new tab —
 * Whisker Haven never collects or processes donations.
 */
export function DonateButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState<Charity[]>([]);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) setCustom(loadCustomCharities());
  }, [open]);

  function addCustom() {
    const trimmedName = name.trim();
    const trimmedUrl = url.trim();
    if (!trimmedName) {
      setError("Give the charity a name.");
      return;
    }
    if (!isSafeDonateUrl(trimmedUrl)) {
      setError("Paste the charity's donation link — it has to start with https://");
      return;
    }
    const next = [...custom, { name: trimmedName, blurb: "Your saved charity.", donateUrl: trimmedUrl }];
    setCustom(next);
    saveCustomCharities(next);
    setName("");
    setUrl("");
    setError("");
  }

  function removeCustom(index: number) {
    const next = custom.filter((_, i) => i !== index);
    setCustom(next);
    saveCustomCharities(next);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className={
            className ??
            "flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground"
          }
        >
          <HandHeart className="h-4 w-4" /> Donate
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Donate</DialogTitle>
          <DialogDescription>
            Pick a charity below, or add any charity of your own. Donate opens the charity&apos;s own
            official donation page — your gift goes straight to them.
          </DialogDescription>
        </DialogHeader>

        <section aria-label="Animal charities">
          <h3 className="mb-2 text-sm font-bold">Animal charities</h3>
          <ul className="space-y-2">
            {ANIMAL_CHARITIES.map((c) => (
              <CharityRow key={c.donateUrl} charity={c} />
            ))}
          </ul>
        </section>

        {custom.length > 0 && (
          <section aria-label="Your charities" className="mt-4">
            <h3 className="mb-2 text-sm font-bold">Your charities</h3>
            <ul className="space-y-2">
              {custom.map((c, i) => (
                <CharityRow key={`${c.donateUrl}-${i}`} charity={c} onRemove={() => removeCustom(i)} />
              ))}
            </ul>
          </section>
        )}

        <section aria-label="Add any charity" className="mt-4 border-t border-border pt-4">
          <h3 className="mb-2 text-sm font-bold">Donate to any charity</h3>
          <p className="mb-3 text-sm text-muted-foreground">
            Add a charity you love and it will be saved here on this device. Not sure about a charity?{" "}
            <a href={CHARITY_LOOKUP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">
              Look it up on Charity Navigator
            </a>{" "}
            before you give.
          </p>
          <div className="space-y-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Charity name"
              className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none"
            />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://their-donation-page"
              inputMode="url"
              className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none"
            />
            {error && <p className="text-sm font-semibold text-destructive">{error}</p>}
            <Button onClick={addCustom} className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold">
              <Plus className="h-4 w-4" /> Add charity
            </Button>
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}

function CharityRow({ charity, onRemove }: { charity: Charity; onRemove?: () => void }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-bold">{charity.name}</p>
        <p className="mt-0.5 break-words text-xs text-muted-foreground">{charity.blurb}</p>
      </div>
      {onRemove && (
        <button
          onClick={onRemove}
          aria-label={`Remove ${charity.name}`}
          className="shrink-0 rounded-lg p-2 text-muted-foreground"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
      <a
        href={charity.donateUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2.5 text-sm font-bold text-primary-foreground"
      >
        Donate <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </li>
  );
}
