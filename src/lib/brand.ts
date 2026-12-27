import { contactEmail, publisherFirstName, siteName, siteUrl, sites } from "../config.ts";
import { checks } from "./checks.ts";
import { guides } from "./guides.ts";
import { services } from "./services.ts";

/** Host only, taken from the configured public address. */
export const domainLabel = new URL(siteUrl).host;

const freePlans = services.filter((service) => service.free_tier === "yes").length;

/**
 * Opening sentence on the homepage and About page.
 * Counts come from this site's own data.
 */
export const brandLead = `${siteName} is a free website that runs ${checks.length} website-health checks in the browser and lists ${services.length} uptime, status-page, observability, and hosting services, with ${guides.length} short guides. ${freePlans} of the listed services showed a free plan on the vendor's own page.`;

/** Plain-text family sentence. The About and home blocks link the words "Helm Hub". */
export const brandFamily = `This site is ${domainLabel}, and it is part of the Helm Hub family. Helm Hub is the front door for these sites. It is not statushelm.com, and it is not Helm, the Kubernetes package manager.`;

export const brandDescription = `${brandLead} ${brandFamily}`;

export const homeTitle = `${siteName} – free website-health tools (${domainLabel})`;

export const alternateName = [domainLabel, "StatusHelm free website-health tools"];

/**
 * Profiles that already appear in this repo. No directory listing is invented.
 * The X address is the one already published on the About page.
 */
export const sameAs = [sites.x];

export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: siteName,
    alternateName,
    url: `${siteUrl}/`,
    description: brandDescription,
    sameAs,
    parentOrganization: {
      "@type": "Organization",
      name: "Helm Hub",
      url: sites.helmHub,
    },
    founder: {
      "@type": "Person",
      name: publisherFirstName,
    },
    email: contactEmail,
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: siteName,
    alternateName,
    url: `${siteUrl}/`,
    description: brandDescription,
    sameAs,
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}
