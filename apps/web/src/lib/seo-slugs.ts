/**
 * VoteTrace Nigeria - Programmatic Civic SEO Slug Helpers.
 *
 * Pure deterministic slugification and entity lookup helpers across all
 * 36 States + FCT, 774 LGAs, and 22 INEC Political Parties.
 */

export function slugifySegment(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[\/\\]+/g, "-")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getStateSlug(stateName: string): string {
  const clean = stateName.trim().toUpperCase();
  if (clean === "FCT" || clean === "FCT ABUJA" || clean === "ABUJA") {
    return "fct-abuja";
  }
  return slugifySegment(stateName);
}

export function getStateDisplayName(stateName: string): string {
  const clean = stateName.trim().toUpperCase();
  if (clean === "FCT" || clean === "FCT ABUJA") {
    return "FCT Abuja";
  }
  return `${stateName.trim()} State`;
}

export function findStateBySlug<T extends { name: string }>(
  states: readonly T[],
  slug: string
): T | undefined {
  const target = slugifySegment(slug);
  if (!target) return undefined;
  return states.find((s) => {
    const stateSlug = getStateSlug(s.name);
    const rawSlug = slugifySegment(s.name);
    if (stateSlug === target || rawSlug === target) return true;
    if (
      (target === "abuja" || target === "fct" || target === "fct-abuja") &&
      s.name.trim().toUpperCase() === "FCT"
    ) {
      return true;
    }
    return false;
  });
}

export function findLgaBySlug<T extends { name: string }>(
  lgas: readonly T[],
  slug: string
): T | undefined {
  const target = slugifySegment(slug);
  if (!target) return undefined;
  return lgas.find((l) => slugifySegment(l.name) === target);
}

export function findPartyBySlug<T extends { acronym: string }>(
  parties: readonly T[],
  slug: string
): T | undefined {
  const target = slugifySegment(slug);
  const rawLower = slug.trim().toLowerCase();
  if (!target && !rawLower) return undefined;
  return parties.find(
    (p) =>
      slugifySegment(p.acronym) === target ||
      p.acronym.trim().toLowerCase() === rawLower
  );
}
