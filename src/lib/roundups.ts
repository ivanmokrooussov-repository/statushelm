import { affiliateLinks } from "../config.ts";
import { collections } from "./collections.ts";
import { checkedDecember2026, longDate } from "./format.ts";
import { requireService, services } from "./services.ts";
import type { Service } from "./types.ts";

export interface RoundupFaq {
  q: string;
  a: string;
}

export interface RoundupLink {
  href: string;
  label: string;
}

export interface Roundup {
  slug: string;
  h1: string;
  /** Meta description. The visible verdict is separate and is what the Article schema uses. */
  description: string;
  verdict: string;
  paragraphs: string[];
  serviceIds: string[];
  faqs: RoundupFaq[];
  related: RoundupLink[];
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

function namesFor(ids: string[]): string[] {
  return ids.map((id) => requireService(id).name).sort((a, b) => a.localeCompare(b));
}

const hostedUptimeIds = collections.find((collection) => collection.slug === "free-hosted-uptime")!.ids;
const statusPageIds = collections.find((collection) => collection.slug === "free-status-page")!.ids;
const uptimeCategoryIds = services.filter((service) => service.category === "Uptime monitoring").map((service) => service.id);

const hostedNames = joinNames(namesFor(hostedUptimeIds));

export const roundups: Roundup[] = [
  {
    slug: "best-free-status-page-tools",
    h1: "Best free status page tools",
    description: "A short verdict and a comparison of free status page tools, using only what each vendor's own page said. Checked December 2026.",
    verdict: "UptimeRobot, Better Stack, and Cronitor each name a status page on a free plan. Cachet is an open-source status page you run yourself, and the page we checked did not show a hosted plan. Instatus is left out of the table because its free-plan text lists 15 monitors checked every 2 minutes and does not name a status page. This is not a quality ranking.",
    paragraphs: [
      "Best on this page means a status page is named on the free plan, or the project is a status page you run yourself. It is not a score. The same services are listed alphabetically, with the rule written out, on the collection page linked below.",
    ],
    serviceIds: statusPageIds,
    faqs: [
      {
        q: "What does best mean on this page?",
        a: "It means the vendor's page names a status page on a free plan, or the project is a status page you run yourself. It is not a test score and not a paid ranking.",
      },
      {
        q: "Does the table pick a winner?",
        a: "No. The verdict says which published free-plan fact matches a hosted page and which one is software you run. It does not rank quality, speed, or support.",
      },
      {
        q: "Where do the facts come from?",
        a: "Each cell is the free-plan note already stored for that service, copied from the vendor's own page. The source links are repeated under Sources. A visit button uses an affiliate URL only when that service is on the affiliate disclosure page.",
      },
    ],
    related: [
      { href: "/collections/free-status-page/", label: "Alphabetical collection: free status page" },
      { href: "/guides/make-a-status-page/", label: "How to make a status page" },
      { href: "/compare/instatus-vs-cachet/", label: "Instatus vs Cachet" },
      { href: "/roundups/best-free-uptime-monitoring/", label: "Best free uptime monitoring" },
    ],
  },
  {
    slug: "best-free-uptime-monitoring",
    h1: "Best free uptime monitoring",
    description: "A short verdict and a comparison of hosted uptime monitors with a free plan on the vendor's own page. Checked December 2026.",
    verdict: `The hosted monitors whose own pages showed a free website or endpoint check are ${hostedNames}. The largest free monitor count in those notes is UptimeRobot's 50, at a 5-minute interval. The shortest free interval in those notes is HetrixTools at 1 minute, for 15 monitors, and that vendor's pricing page could not be read. StatusCake's free note is the one that lists an SSL monitor. This is not a paid ranking.`,
    paragraphs: [
      "Best on this page means the vendor's page shows a free plan with a website, endpoint, or uptime monitor. Self-hosted software and trial-only offers are in the alternatives roundup, not in this table. The alphabetical collection linked below uses the same rule and does not add a verdict.",
    ],
    serviceIds: hostedUptimeIds,
    faqs: [
      {
        q: "What does best mean on this page?",
        a: "It means the vendor's own page shows a free plan that checks a website or an endpoint. It is not a score, a speed test, or a paid ranking.",
      },
      {
        q: "Why is Uptime Kuma not in the table?",
        a: "Uptime Kuma is software you run yourself. This table is hosted monitors whose pages showed a free plan. Uptime Kuma is on the uptime monitoring alternatives page.",
      },
      {
        q: "Where do the facts come from?",
        a: "Each cell is the free-plan note already stored for that service, copied from the vendor's own page. The source links are repeated under Sources. A visit button uses an affiliate URL only when that service is on the affiliate disclosure page.",
      },
    ],
    related: [
      { href: "/collections/free-hosted-uptime/", label: "Alphabetical collection: free hosted uptime" },
      { href: "/guides/set-up-free-uptime-monitoring/", label: "How to set up free uptime monitoring" },
      { href: "/roundups/uptime-monitoring-alternatives/", label: "Uptime monitoring alternatives" },
      { href: "/compare/uptimerobot-vs-better-stack/", label: "UptimeRobot vs Better Stack" },
    ],
  },
  {
    slug: "uptime-monitoring-alternatives",
    h1: "Uptime monitoring alternatives",
    description: "Alternatives to paid uptime monitoring, from the StatusHelm directory, with a verdict and a table dated December 2026.",
    verdict: `If you want a permanent free website check, the pages here that showed one are ${hostedNames}. Pingdom's pricing page did not show a free plan. Oh Dear showed a 10-day trial, and updown.io showed 100,000 free credits rather than a permanent free monitor count. Freshping's page did not describe a current allowance, so no numbers are listed for it. Uptime Kuma is free to run yourself. Healthchecks.io's free plan is 20 cron jobs, a heartbeat for a scheduled task, not a check of a public web page. This is not a claim that one product replaces another, and it is not a ranking.`,
    paragraphs: [
      "These are the uptime-monitoring services in this directory. The order of the table is alphabetical. A row is not a promise that the product can stand in for another, and a trial is not written down as a free plan.",
    ],
    serviceIds: uptimeCategoryIds,
    faqs: [
      {
        q: "What does alternatives mean on this page?",
        a: "It means other uptime-monitoring services in this directory, including free plans, trials, and software you run yourself. It is not a ranked list of replacements.",
      },
      {
        q: "Which rows are a permanent free website check?",
        a: `The verdict names them: ${hostedNames}. The other rows are a trial, credits, an unknown allowance, a self-hosted tool, or cron heartbeats. Read the free-plan cell before you treat one as a substitute.`,
      },
      {
        q: "Where do the facts come from?",
        a: "Each cell is the free-plan note already stored for that service, copied from the vendor's own page. The source links are repeated under Sources. A visit button uses an affiliate URL only when that service is on the affiliate disclosure page.",
      },
    ],
    related: [
      { href: "/roundups/best-free-uptime-monitoring/", label: "Best free uptime monitoring" },
      { href: "/collections/free-hosted-uptime/", label: "Alphabetical collection: free hosted uptime" },
      { href: "/compare/uptimerobot-vs-oh-dear/", label: "UptimeRobot vs Oh Dear" },
      { href: "/compare/uptime-kuma-vs-uptimerobot/", label: "Uptime Kuma vs UptimeRobot" },
      { href: "/guides/set-up-free-uptime-monitoring/", label: "How to set up free uptime monitoring" },
    ],
  },
];

export function presentRoundup(roundup: Roundup): {
  list: Service[];
  checkedNote: string;
  faqs: RoundupFaq[];
  verdictText: string;
} {
  const list = roundup.serviceIds.map((id) => requireService(id)).sort((a, b) => a.name.localeCompare(b.name));
  const dates = [...new Set(list.map((service) => service.date_verified))].sort();
  const checkedNote = `${checkedDecember2026}. The cells were copied from each vendor's own page on ${dates.map(longDate).join(" and ")}. A limit that page did not state is not in the table.`;
  const affiliate = list.filter((service) => Boolean(affiliateLinks[service.id]?.trim()));
  const plain = list.filter((service) => !affiliateLinks[service.id]?.trim());
  const affiliateAnswer = affiliate.length === 0
    ? "None of the visit links on this page is an affiliate link. Each one keeps the vendor's own address."
    : `${joinNames(affiliate.map((service) => service.name))} ${affiliate.length === 1 ? "is" : "are"} labelled affiliate. ${plain.length ? `${joinNames(plain.map((service) => service.name))} keep the vendor's own address. ` : ""}A commission does not change the order or the facts.`;
  const faqs = [
    ...roundup.faqs,
    { q: "When were the facts checked?", a: checkedNote },
    { q: "Which visit links are affiliate links?", a: affiliateAnswer },
  ];
  return { list, checkedNote, faqs, verdictText: `Verdict. ${roundup.verdict}` };
}

const roundupSlugs = new Set<string>();
for (const roundup of roundups) {
  if (roundupSlugs.has(roundup.slug)) throw new Error(`Duplicate roundup ${roundup.slug}`);
  roundupSlugs.add(roundup.slug);
  if (`${roundup.verdict} ${roundup.description} ${roundup.paragraphs.join(" ")}`.includes("$")) {
    throw new Error(`Roundup ${roundup.slug} contains a dollar sign`);
  }
  presentRoundup(roundup);
}
