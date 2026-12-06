/**
 * Site settings the owner edits. Service facts live in src/data/services.ts, not here.
 *
 * Affiliate links: once a program approves you, add your tracking URL under
 * affiliateLinks, keyed by the service id. Services without a line keep linking
 * to their official site. Do not put tracking URLs in the data file.
 */
export const siteName = "StatusHelm";
export const tagline = "Free website checks, and a plain-language directory of monitoring and hosting";

/** Keep this in sync with `site` in astro.config.mjs. No trailing slash. */
export const siteUrl = "https://statushelm.pages.dev";

export const contactUrl = "https://mokrooussov.gumroad.com";

/** Sibling sites. These are not affiliate links. */
export const sites = {
  utilityHelm: "https://utilityhelm.pages.dev",
  recordHelm: "https://recordhelm.pages.dev",
  indexHelm: "https://indexhelm.pages.dev",
  privateAsync: "https://privateasync.pages.dev",
  aiModelReviewHub: "https://ai-model-review-hub.pages.dev",
  x: "https://x.com/Mokroousso49370",
} as const;

/**
 * Tracking URLs. Empty on purpose: every visit button uses the vendor's own
 * address, with no tracking parameters added by this site.
 *
 * Example, after a program approves you:
 *   uptimerobot: "https://example.com/your-tracking-link",
 */
export const affiliateLinks: Record<string, string> = {};

export const affiliateDisclosure =
  "Some links may be affiliate links. If you buy through one, StatusHelm may earn a commission at no extra cost to you. It never changes the alphabetical order or the facts on the page.";
