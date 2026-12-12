// Pure helpers for the bonded-pair + longest-waiting spotlight.
// A "unit" is what an adopter applies for: one solo cat, or a bonded
// pair shown and applied for together so the pair can't be split.

export type SpotlightCat = {
  id: string;
  name?: string;
  intake_date?: string | null;
  bonded_with_id?: string | null;
};

export type SpotlightUnit<T extends SpotlightCat> = {
  key: string;
  cats: T[];
  isPair: boolean;
  /** Longest wait among the unit's cats; null when no intake date is known. */
  daysWaiting: number | null;
};

const DAY_MS = 86_400_000;

/** Whole days from intake_date (YYYY-MM-DD) to today, in UTC. Null if unknown/invalid. */
export function daysWaiting(
  intakeDate: string | null | undefined,
  today: Date = new Date(),
): number | null {
  if (!intakeDate) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(intakeDate);
  if (!m) return null;
  const start = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const end = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  if (Number.isNaN(start)) return null;
  return Math.max(0, Math.floor((end - start) / DAY_MS));
}

export function waitingLabel(days: number | null): string | null {
  if (days == null) return null;
  if (days === 0) return "Waiting since today";
  if (days === 1) return "Waiting 1 day";
  return `Waiting ${days} days`;
}

/**
 * Group cats into solo/pair units. A pair is formed when either cat
 * points at the other (links should be symmetric, but a one-sided link
 * still keeps the pair together). A partner who isn't in the list
 * (e.g. not available yet) leaves the cat as a solo unit here.
 */
export function groupBondedPairs<T extends SpotlightCat>(
  cats: T[],
  today: Date = new Date(),
): SpotlightUnit<T>[] {
  const byId = new Map(cats.map((c) => [c.id, c]));
  // Reverse links, so a one-sided bond still groups both cats.
  const claimedBy = new Map<string, string>();
  for (const c of cats) {
    if (c.bonded_with_id && c.bonded_with_id !== c.id && byId.has(c.bonded_with_id)) {
      claimedBy.set(c.bonded_with_id, c.id);
    }
  }
  const seen = new Set<string>();
  const units: SpotlightUnit<T>[] = [];
  for (const cat of cats) {
    if (seen.has(cat.id)) continue;
    const partnerId =
      cat.bonded_with_id &&
      cat.bonded_with_id !== cat.id &&
      byId.has(cat.bonded_with_id) &&
      !seen.has(cat.bonded_with_id)
        ? cat.bonded_with_id
        : claimedBy.get(cat.id) && !seen.has(claimedBy.get(cat.id)!)
          ? claimedBy.get(cat.id)!
          : null;
    const members = partnerId ? [cat, byId.get(partnerId)!] : [cat];
    for (const m of members) seen.add(m.id);
    const waits = members
      .map((m) => daysWaiting(m.intake_date, today))
      .filter((d): d is number => d != null);
    units.push({
      key: members.map((m) => m.id).join("+"),
      cats: members,
      isPair: members.length > 1,
      daysWaiting: waits.length ? Math.max(...waits) : null,
    });
  }
  return units;
}

/** Longest-waiting first; unknown waits last. Returns a new array. */
export function rankByLongestWaiting<T extends SpotlightCat>(
  units: SpotlightUnit<T>[],
): SpotlightUnit<T>[] {
  return [...units].sort((a, b) => {
    if (a.daysWaiting == null && b.daysWaiting == null) return 0;
    if (a.daysWaiting == null) return 1;
    if (b.daysWaiting == null) return -1;
    if (b.daysWaiting !== a.daysWaiting) return b.daysWaiting - a.daysWaiting;
    return (a.cats[0]?.name ?? "").localeCompare(b.cats[0]?.name ?? "");
  });
}
