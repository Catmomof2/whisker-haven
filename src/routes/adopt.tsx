import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Search } from "lucide-react";
import { listAdoptableCats } from "@/lib/shelter.functions";
import { CatAvatar } from "@/components/AppShell";
import { AdoptionApplyForm } from "@/components/AdoptionApplyForm";
import { DonateButton } from "@/components/DonateButton";
import { WaitingBadge } from "@/components/WaitingBadge";
import { groupBondedPairs, rankByLongestWaiting, type SpotlightUnit } from "@/lib/spotlight";

const adoptQuery = (slug: string) => ({ queryKey: ["adoptable", slug], queryFn: () => listAdoptableCats({ data: { slug } }) });
type PublicCat = NonNullable<Awaited<ReturnType<typeof listAdoptableCats>>>["cats"][number];
type Unit = SpotlightUnit<PublicCat>;

export const Route = createFileRoute("/adopt")({
  validateSearch: (s: Record<string, unknown>) => ({ rescue: typeof s["rescue"] === "string" ? s["rescue"] : "whisker-haven" }),
  loaderDeps: ({ search }) => ({ slug: search.rescue }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(adoptQuery(deps.slug)),
  head: ({ loaderData }) => ({
    meta: [
      { title: `Adopt a cat — ${loaderData?.shelter.name ?? "Cat Rescue"}` },
      { name: "description", content: `Meet available adult cats at ${loaderData?.shelter.name ?? "this rescue"} and apply to adopt.` },
      { property: "og:title", content: `Adopt a cat — ${loaderData?.shelter.name ?? "Cat Rescue"}` },
      { property: "og:description", content: `Meet available adult cats at ${loaderData?.shelter.name ?? "this rescue"} and apply to adopt.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdoptPage,
});

type AgeGroup = "all" | "kitten" | "young" | "adult" | "senior";

const AGE_GROUPS: { id: AgeGroup; label: string }[] = [
  { id: "all", label: "All ages" },
  { id: "kitten", label: "Kitten" },
  { id: "young", label: "Young" },
  { id: "adult", label: "Adult" },
  { id: "senior", label: "Senior" },
];

function ageGroupOf(age: number | null): AgeGroup | null {
  if (age == null) return null;
  if (age < 1) return "kitten";
  if (age <= 2) return "young";
  if (age <= 6) return "adult";
  return "senior";
}

function AdoptPage() {
  const { rescue } = Route.useSearch();
  const { data: page } = useSuspenseQuery(adoptQuery(rescue));
  const cats = page?.cats ?? [];
  const [applyFor, setApplyFor] = useState<Unit | null>(null);
  const [q, setQ] = useState("");
  const [age, setAge] = useState<AgeGroup>("all");
  const [tag, setTag] = useState("all");
  const [bondedOnly, setBondedOnly] = useState(false);
  const [waiting90, setWaiting90] = useState(false);

  const tags = [...new Set(cats.flatMap((c) => c.tags))].sort();
  // Bonded pairs are one unit; default order is longest-waiting first.
  const units = rankByLongestWaiting(groupBondedPairs(cats));
  const spotlight = units[0] ?? null;
  const filtering = q.trim() !== "" || age !== "all" || tag !== "all" || bondedOnly || waiting90;

  // Filters apply to units: a pair matches age/tag/search if either cat does,
  // so a bonded pair is never hidden (or split) by a filter on one cat.
  const list = units.filter((u) => {
    if (bondedOnly && !u.isPair) return false;
    if (waiting90 && (u.daysWaiting == null || u.daysWaiting < 90)) return false;
    if (age !== "all" && !u.cats.some((c) => ageGroupOf(c.age_years) === age)) return false;
    if (tag !== "all" && !u.cats.some((c) => c.tags.includes(tag))) return false;
    if (q.trim()) {
      const hay = u.cats.map((c) => `${c.name} ${c.breed ?? ""} ${c.color ?? ""} ${c.temperament ?? ""} ${c.tags.join(" ")}`).join(" ").toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });
  // Only spotlight when a wait is actually known (before the migration
  // lands, intake dates aren't public yet and every wait is unknown).
  const showSpotlight = !filtering && spotlight != null && spotlight.daysWaiting != null;
  // The spotlight cat/pair isn't repeated in the list below it.
  const shown = showSpotlight ? list.filter((u) => u.key !== spotlight.key) : list;

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${active ? "bg-foreground text-background" : "bg-secondary text-secondary-foreground"}`;

  return (
    <div className="mx-auto min-h-screen max-w-md bg-background pb-12">
      <header className="px-5 pb-4 pt-8">
        <h1 className="font-display text-3xl font-semibold">{page?.shelter.name ?? "Rescue not found"}</h1>
        <p className="mt-2 break-words text-lg font-semibold">{page?.shelter.adoption_heading}</p>
        <p className="mt-2 whitespace-pre-line break-words text-sm text-muted-foreground">{page?.shelter.adoption_intro}</p>
        {page?.shelter.location && <p className="mt-3 break-words text-sm text-muted-foreground">{page.shelter.location}</p>}
        {page?.shelter.contact_phone && <p className="mt-1 break-words text-sm text-muted-foreground">{page.shelter.contact_phone}</p>}
        <DonateButton className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground" />
      </header>
      <div className="space-y-4 px-5">
        {page?.shelter.adoption_process && <section className="border-y border-border py-4"><h2 className="font-display text-xl font-semibold">Adoption process</h2><p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed">{page.shelter.adoption_process}</p></section>}
        {!page && <p>This rescue link is not available.</p>}
        {page && cats.length === 0 && <p className="rounded-xl bg-card p-5 text-sm">No cats are available right now — check back soon!</p>}
        {page && cats.length > 0 && (
          <>
            {showSpotlight && spotlight && (
              <section aria-label="Waiting longest">
                <h2 className="mb-2 font-display text-xl font-semibold">Waiting longest</h2>
                <UnitCard unit={spotlight} rescue={rescue} featured onApply={() => setApplyFor(spotlight)} />
              </section>
            )}
            <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, breed…" className="w-full bg-transparent py-3 text-sm outline-none" />
            </div>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
              <button onClick={() => setBondedOnly(!bondedOnly)} aria-pressed={bondedOnly} className={chip(bondedOnly)}>Bonded pairs</button>
              <button onClick={() => setWaiting90(!waiting90)} aria-pressed={waiting90} className={chip(waiting90)}>Waiting 90+ days</button>
              {AGE_GROUPS.map((g) => (
                <button key={g.id} onClick={() => setAge(g.id)} className={chip(age === g.id)}>
                  {g.label}
                </button>
              ))}
            </div>
            {tags.length > 0 && (
              <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
                <button onClick={() => setTag("all")} className={chip(tag === "all")}>All traits</button>
                {tags.map((t) => (
                  <button key={t} onClick={() => setTag(t)} className={chip(tag === t)}>
                    {t}
                  </button>
                ))}
              </div>
            )}
            {list.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">No cats match those filters. Try clearing a filter or two.</p>
            )}
          </>
        )}
        {shown.map((u) => (
          <UnitCard key={u.key} unit={u} rescue={rescue} onApply={() => setApplyFor(u)} />
        ))}
      </div>
      <footer className="mt-10 flex items-center justify-center gap-5 text-xs text-muted-foreground">
        <Link to="/auth" search={{}} className="font-semibold">Staff sign-in</Link>
        <Link to="/privacy" className="font-semibold underline underline-offset-4">Privacy</Link>
      </footer>
      {applyFor && <AdoptionApplyForm slug={rescue} cats={applyFor.cats} onClose={() => setApplyFor(null)} />}
    </div>
  );
}

function CatPhoto({ cat }: { cat: PublicCat }) {
  return cat.photo_url ? (
    <img src={cat.photo_url} alt={cat.name} className="aspect-[4/3] w-full object-cover" />
  ) : (
    <div className="flex aspect-[4/3] items-center justify-center bg-warm"><CatAvatar src={null} name={cat.name} className="h-20 w-20" /></div>
  );
}

function UnitCard({ unit, rescue, featured = false, onApply }: { unit: Unit; rescue: string; featured?: boolean; onApply: () => void }) {
  const names = unit.cats.map((c) => c.name).join(" & ");
  return (
    <article className={`overflow-hidden rounded-xl border bg-card shadow-soft ${featured ? "border-primary ring-2 ring-primary/40" : "border-border"}`}>
      <div className={unit.isPair ? "grid grid-cols-2" : ""}>
        {unit.cats.map((c) => <CatPhoto key={c.id} cat={c} />)}
      </div>
      <div className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-2xl font-semibold">{names}</h2>
          {unit.isPair && <span className="rounded-full bg-warm px-2.5 py-1 text-[11px] font-bold">Bonded pair</span>}
          <WaitingBadge days={unit.daysWaiting} />
        </div>
        {unit.isPair && (
          <p className="mt-1 text-sm font-semibold">{names} are bonded and go home together.</p>
        )}
        {unit.cats.map((c) => (
          <div key={c.id} className="mt-3">
            {unit.isPair && <h3 className="font-display text-lg font-semibold">{c.name}</h3>}
            <p className="text-xs font-semibold text-muted-foreground">
              {[c.age_years != null && `${c.age_years} yrs`, c.sex, c.breed, c.color].filter(Boolean).join(" · ")}
            </p>
            {c.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {c.tags.map((t) => <span key={t} className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold">{t}</span>)}
              </div>
            )}
            {c.bio ? <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{c.bio}</p> : c.temperament && <p className="mt-2 text-sm">{c.temperament}</p>}
            <Link to="/adopt/$id" params={{ id: c.id }} search={{ rescue }} className="mt-2 inline-block text-sm font-semibold text-primary">
              See {c.name}&apos;s full profile →
            </Link>
          </div>
        ))}
        <Button onClick={onApply} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground">
          <Heart className="h-4 w-4" /> {unit.isPair ? `Apply to adopt both ${names}` : `Apply to adopt ${names}`}
        </Button>
      </div>
    </article>
  );
}
