export type Charity = {
  name: string;
  blurb: string;
  donateUrl: string;
};

/**
 * Animal charities shown in the Donate picker. Every link goes to the
 * charity's own official donation page — Whisker Haven never collects
 * or processes the money.
 */
export const ANIMAL_CHARITIES: Charity[] = [
  {
    name: "PAWS (Progressive Animal Welfare Society)",
    blurb: "Washington shelter and wildlife center — cats, dogs, and injured wildlife.",
    donateUrl: "https://www.paws.org/donate/",
  },
  {
    name: "Seattle Humane",
    blurb: "Bellevue shelter and adoption center serving the Puget Sound area.",
    donateUrl: "https://www.seattlehumane.org/donate/",
  },
  {
    name: "Alley Cat Allies",
    blurb: "Advocacy and hands-on help for community cats and trap-neuter-return.",
    donateUrl: "https://www.alleycat.org/donate/",
  },
  {
    name: "Best Friends Animal Society",
    blurb: "No-kill sanctuary and national work to end shelter killing.",
    donateUrl: "https://bestfriends.org/donate",
  },
  {
    name: "ASPCA",
    blurb: "Rescue, sheltering, and protection for animals across the country.",
    donateUrl: "https://www.aspca.org/donate",
  },
  {
    name: "Humane World for Animals",
    blurb: "Formerly the Humane Society of the United States — animal protection worldwide.",
    donateUrl: "https://www.humanesociety.org/donate",
  },
];

/** Where people can look up any charity before giving. */
export const CHARITY_LOOKUP_URL = "https://www.charitynavigator.org/";

const CUSTOM_KEY = "whisker-haven-custom-charities";

export function loadCustomCharities(): Charity[] {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is Charity =>
        typeof c === "object" && c !== null &&
        typeof (c as Charity).name === "string" &&
        typeof (c as Charity).donateUrl === "string" &&
        isSafeDonateUrl((c as Charity).donateUrl),
    ).map((c) => ({ name: c.name, blurb: c.blurb ?? "Your saved charity.", donateUrl: c.donateUrl }));
  } catch {
    return [];
  }
}

export function saveCustomCharities(charities: Charity[]) {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(charities));
  } catch {
    // Storage unavailable (private mode etc.) — the charity still works this visit.
  }
}

/** Only https links are accepted for a user-entered charity. */
export function isSafeDonateUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
