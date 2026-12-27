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
export const siteUrl = "https://status.helmhubtools.com";

export const contactUrl = "https://mokrooussov.gumroad.com";
export const contactEmail = "hello@helmhubtools.com";
export const publisherFirstName = "Ivan";
/** Day this release re-read vendor pages that could be opened. */
export const factsCheckedOn = "2026-12-27";

/** Sibling sites. These are not affiliate links. */
export const sites = {
  helmHub: "https://helmhubtools.com",
  dataHelm: "https://data.helmhubtools.com",
  utilityHelm: "https://utility.helmhubtools.com",
  recordHelm: "https://record.helmhubtools.com",
  indexHelm: "https://index.helmhubtools.com",
  privateAsync: "https://async.helmhubtools.com",
  aiModelReviewHub: "https://ai.helmhubtools.com",
  x: "https://x.com/Mokroousso49370",
} as const;

/**
 * Tracking URLs, keyed by the service id. A service with no line keeps the
 * vendor's own address, with no tracking parameters added by this site.
 * Do not put a tracking URL in the data file, and do not add query parameters
 * beyond what the program gave you.
 */
export const affiliateLinks: Record<string, string> = {
  uptimerobot: "https://uptimerobot.com/?red=record",
  "better-stack": "https://betterstack.com/?ref=b-kbry",
  "oh-dear": "https://ohdear.app/register?via=ivan",
  hetrixtools: "https://hetrix.tools/u-571819",
};

export const affiliateDisclosure =
  "Some links may be affiliate links. If you buy through one, StatusHelm may earn a commission at no extra cost to you. It never changes the alphabetical order or the facts on the page.";
