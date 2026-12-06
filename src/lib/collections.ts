import { requireService, services } from "./services.ts";
import type { Service } from "./types.ts";

export interface Collection {
  slug: string;
  name: string;
  title: string;
  description: string;
  lede: string;
  rule: string;
  ids: string[];
}

export const collections: Collection[] = [
  {
    slug: "free-hosted-uptime",
    name: "Best for a free hosted uptime check",
    title: "Best for a free hosted uptime check | StatusHelm",
    description: "Uptime monitors whose own pages show a free plan that checks a website or endpoint. Alphabetical, not a ranking.",
    lede: "These vendors' own pages show a free plan that includes a website or endpoint check. 'Best for' here means the free plan matches that job. It is not a score.",
    rule: "The vendor's page shows a free plan with website, endpoint, or uptime monitors. Self-hosted software and trial-only offers are in other collections.",
    ids: ["better-stack", "checkly", "cronitor", "hetrixtools", "statuscake", "uptimerobot"],
  },
  {
    slug: "no-credit-card",
    name: "Best for starting with no credit card",
    title: "Best for monitoring with no credit card | StatusHelm",
    description: "Monitoring services whose pages say the free plan does not need a credit card.",
    lede: "Only services whose own page says you do not need a credit card are listed. Others may also skip the card; if the page did not say so, they are not here.",
    rule: "The page we checked says the free plan does not require a credit card.",
    ids: ["checkly", "healthchecks", "uptimerobot"],
  },
  {
    slug: "free-status-page",
    name: "Best for a free status page",
    title: "Best for a free status page | StatusHelm",
    description: "Services that include a status page on a free plan, or a status page you host yourself.",
    lede: "A status page is the public note visitors read during an outage. These listings either include one on a free plan or are a status page you run yourself.",
    rule: "A status page is named on the free plan, or the project is a self-hosted status page.",
    ids: ["better-stack", "cachet", "cronitor", "uptimerobot"],
  },
  {
    slug: "cron-and-heartbeats",
    name: "Best for cron jobs and heartbeats",
    title: "Best for cron jobs and heartbeats | StatusHelm",
    description: "Tools whose pages describe cron, heartbeat, or scheduled-job checks on a free plan.",
    lede: "A website check cannot see a backup script that never answers the web. These pages describe a ping or a heartbeat the job sends when it finishes.",
    rule: "The free plan, as described on the vendor's page, includes cron jobs or heartbeats.",
    ids: ["better-stack", "cronitor", "healthchecks"],
  },
  {
    slug: "static-site",
    name: "Best for a static site at no charge",
    title: "Best for publishing a static site at no charge | StatusHelm",
    description: "Hosts whose pages describe a free allowance for a static site or static assets.",
    lede: "A static site is files the host serves as they are: HTML, CSS, and images. These pages describe a way to publish that without a monthly charge, with the limits written on each row.",
    rule: "The vendor's page describes a free allowance that covers a static site or static asset requests.",
    ids: ["cloudflare", "digitalocean", "github-pages", "netlify", "render", "vercel"],
  },
  {
    slug: "run-it-yourself",
    name: "Best for running it yourself",
    title: "Best for running monitoring yourself | StatusHelm",
    description: "Monitoring and status-page software you can run on your own server because the code is published.",
    lede: "These projects publish source code you can run on a server you control. You do the updates. Healthchecks.io also offers a hosted free plan; the other two did not show one.",
    rule: "The source code is published under a license that allows you to run it.",
    ids: ["cachet", "healthchecks", "uptime-kuma"],
  },
];

export function collectionServices(collection: Collection): Service[] {
  return collection.ids.map((id) => requireService(id)).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}

const slugs = new Set<string>();
for (const collection of collections) {
  if (slugs.has(collection.slug)) throw new Error(`Duplicate collection ${collection.slug}`);
  slugs.add(collection.slug);
  const list = collectionServices(collection);
  if (list.length < 2) throw new Error(`Collection ${collection.slug} needs at least two services`);
}
void services;
