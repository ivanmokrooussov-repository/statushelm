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
    ids: ["atlassian-statuspage", "better-stack", "cachet", "cronitor", "instatus", "uptimerobot"],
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
    name: "Best free static hosting",
    title: "Best free static hosting | StatusHelm",
    description: "Hosts whose pages describe a free allowance for a static site or static assets. Alphabetical, not a speed ranking.",
    lede: "A static site is files the host serves as they are: HTML, CSS, and images. These pages describe a way to publish that without a monthly charge. 'Best' means the free allowance matches that job. It is not a score.",
    rule: "The vendor's page describes a free allowance that covers a static site or static asset requests.",
    ids: ["cloudflare", "digitalocean", "github-pages", "netlify", "render", "vercel"],
  },
  {
    slug: "cheap-vps-europe",
    name: "Best for a cheap VPS in Europe",
    title: "Best for a cheap VPS in Europe | StatusHelm",
    description: "Virtual-server providers that list a European location and showed a starting price. Alphabetical, not sorted by price.",
    lede: "These companies sell a virtual server, name at least one European location on their own page, and printed a starting price. The list is alphabetical. It is not a claim about who is cheapest, fastest, or most reliable.",
    rule: "Sells virtual servers, lists a European location, and the pricing page showed a starting price on the check date.",
    ids: ["contabo", "digitalocean", "hetzner", "lightsail", "scaleway", "upcloud", "vultr"],
  },
  {
    slug: "cheap-vps-north-america",
    name: "Best for a cheap VPS in North America",
    title: "Best for a cheap VPS in North America | StatusHelm",
    description: "Virtual-server providers that list a North American location and showed a starting price. Alphabetical, not sorted by price.",
    lede: "These companies sell a virtual server, name at least one North American location on their own page, and printed a starting price. Alphabetical order is not a price ranking.",
    rule: "Sells virtual servers, lists a North American location, and the pricing page showed a starting price on the check date.",
    ids: ["contabo", "digitalocean", "hetzner", "lightsail", "upcloud", "vultr"],
  },
  {
    slug: "wordpress-hosting",
    name: "Best for WordPress",
    title: "Best for WordPress hosting | StatusHelm",
    description: "Hosts whose own pages describe WordPress hosting or a one-click WordPress install. Not a performance ranking.",
    lede: "WordPress needs PHP and a database. These pages either sell WordPress hosting or say WordPress is a one-click install on a server you still administer. The second kind is more work.",
    rule: "The vendor's page describes WordPress hosting or names WordPress as something you can install.",
    ids: ["cloudways", "contabo", "digitalocean", "dreamhost", "hetzner", "kinsta", "lightsail", "siteground"],
  },
  {
    slug: "paas-for-beginners",
    name: "Best PaaS for beginners",
    title: "Best PaaS for beginners | StatusHelm",
    description: "App platforms with a free plan where you do not administer the operating system. Alphabetical, not a difficulty score.",
    lede: "A platform, sometimes called PaaS, runs the app for you. These pages show a free allowance and do not ask you to patch a server. 'Beginner' here means that shape of product, not a lab test of which signup is easier.",
    rule: "The page shows a free plan for an app or a site, and the visitor does not administer the operating system.",
    ids: ["cloudflare", "fly-io", "netlify", "railway", "render", "vercel"],
  },
  {
    slug: "free-hosting-allowance",
    name: "Best for a free hosting allowance",
    title: "Best for a free hosting allowance | StatusHelm",
    description: "Hosting and database vendors whose pages show a free plan, not only a trial. Limits differ and are on each row.",
    lede: "A free allowance is not the same product on every row. One is static files, one is a small app, one is a database, one is a virtual machine that can be reclaimed if it sits idle. Read the row.",
    rule: "The vendor's page shows a free hosting, app, virtual-machine, or database allowance, not only a trial.",
    ids: ["cloudflare", "digitalocean", "fly-io", "github-pages", "neon", "netlify", "oracle-cloud", "railway", "render", "supabase", "vercel"],
  },
  {
    slug: "managed-databases",
    name: "Best for a managed database",
    title: "Best for a managed database | StatusHelm",
    description: "Databases the vendor runs for you, with a free plan on the pricing page. Not a benchmark.",
    lede: "A managed database is the data store beside an app. These two pages show a free Postgres allowance. They do not host the website files.",
    rule: "The product is a managed database and the pricing page shows a free plan.",
    ids: ["neon", "supabase"],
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
