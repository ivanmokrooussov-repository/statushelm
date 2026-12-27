import { checks } from "./checks.ts";
import { collections } from "./collections.ts";
import { comparisons } from "./comparisons.ts";
import { guides } from "./guides.ts";
import { roundups } from "./roundups.ts";
import { services } from "./services.ts";

const SITE_UPDATED = "2026-12-27";

const serviceDates = new Map(services.map((service) => [service.id, service.date_verified]));

function later(a: string, b: string): string {
  return a > b ? a : b;
}

/** ISO date for sitemap lastmod. Uses the vendor check date when the page is a directory row. */
export function lastmodForPath(pathname: string): string {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const service = path.match(/^\/(?:services|alternatives)\/([^/]+)\/$/);
  if (service) return serviceDates.get(service[1]) ?? SITE_UPDATED;
  const compare = path.match(/^\/compare\/([^/]+)\/$/);
  if (compare) {
    const pair = comparisons.find((item) => item.slug === compare[1]);
    if (!pair) return SITE_UPDATED;
    const left = serviceDates.get(pair.left) ?? SITE_UPDATED;
    const right = serviceDates.get(pair.right) ?? SITE_UPDATED;
    return later(left, right);
  }
  if (path.startsWith("/tools/") && path !== "/tools/") {
    const slug = path.slice("/tools/".length, -1);
    return checks.some((check) => check.slug === slug) ? SITE_UPDATED : SITE_UPDATED;
  }
  if (path.startsWith("/guides/") && path !== "/guides/") {
    const slug = path.slice("/guides/".length, -1);
    return guides.some((guide) => guide.slug === slug) ? SITE_UPDATED : SITE_UPDATED;
  }
  if (path.startsWith("/collections/") && path !== "/collections/") {
    const slug = path.slice("/collections/".length, -1);
    const collection = collections.find((item) => item.slug === slug);
    if (!collection) return SITE_UPDATED;
    return collection.ids.map((id) => serviceDates.get(id) ?? SITE_UPDATED).sort().at(-1) ?? SITE_UPDATED;
  }
  if (path.startsWith("/roundups/") && path !== "/roundups/") {
    const slug = path.slice("/roundups/".length, -1);
    const roundup = roundups.find((item) => item.slug === slug);
    if (!roundup) return SITE_UPDATED;
    return roundup.serviceIds.map((id) => serviceDates.get(id) ?? SITE_UPDATED).sort().at(-1) ?? SITE_UPDATED;
  }
  return SITE_UPDATED;
}
