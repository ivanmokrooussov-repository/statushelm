import { requireService } from "./services.ts";

export interface Comparison {
  slug: string;
  left: string;
  right: string;
  lede: string;
  description: string;
}

export const comparisons: Comparison[] = [
  {
    slug: "uptimerobot-vs-better-stack",
    left: "uptimerobot",
    right: "better-stack",
    description: "UptimeRobot and Better Stack compared on the free plan each pricing page showed, with sources and dates.",
    lede: "UptimeRobot's pricing page shows a free plan with 50 monitors on a 5-minute interval and one basic status page. Better Stack's pricing page shows a free plan for personal projects with 10 monitors and heartbeats, one status page, and a listed bundle of logs, traces, and exceptions.",
  },
  {
    slug: "uptimerobot-vs-statuscake",
    left: "uptimerobot",
    right: "statuscake",
    description: "UptimeRobot and StatusCake compared on the free plans their pricing pages showed.",
    lede: "Both pricing pages show a permanent free plan with a 5-minute uptime interval. UptimeRobot lists 50 monitors and one basic status page. StatusCake lists 10 uptime monitors, plus one page-speed monitor, one domain monitor, and one SSL monitor.",
  },
  {
    slug: "uptimerobot-vs-hetrixtools",
    left: "uptimerobot",
    right: "hetrixtools",
    description: "UptimeRobot and HetrixTools compared on the free uptime allowances their pages showed.",
    lede: "UptimeRobot's pricing page lists 50 monitors every 5 minutes. HetrixTools' homepage says 15 uptime monitors are free forever and are checked every minute. HetrixTools' pricing page could not be read on the check date, so nothing else from it is included.",
  },
  {
    slug: "uptimerobot-vs-pingdom",
    left: "uptimerobot",
    right: "pingdom",
    description: "UptimeRobot and Pingdom compared on whether a free plan was shown.",
    lede: "UptimeRobot's pricing page shows a free plan. Pingdom's pricing page describes paid synthetic monitoring and paid real user monitoring, and it did not show a free plan.",
  },
  {
    slug: "uptimerobot-vs-cronitor",
    left: "uptimerobot",
    right: "cronitor",
    description: "UptimeRobot and Cronitor compared on free monitors, check interval, and status pages.",
    lede: "UptimeRobot's free plan lists 50 monitors, a 5-minute interval, and one basic status page. Cronitor's free Hacker plan lists 5 monitors, a fastest check of 5 minutes, one user, and one basic status page. Cronitor also says every plan includes cron and heartbeat checks.",
  },
  {
    slug: "checkly-vs-cronitor",
    left: "checkly",
    right: "cronitor",
    description: "Checkly and Cronitor compared on what each free plan page says it includes.",
    lede: "Checkly's Hobby plan includes 10 uptime monitors and monthly caps on API and browser check runs, and the FAQ says you do not need a card. Cronitor's free plan is 5 monitors, with email and Slack alerts and a basic status page.",
  },
  {
    slug: "healthchecks-vs-cronitor",
    left: "healthchecks",
    right: "cronitor",
    description: "Healthchecks.io and Cronitor compared for cron and scheduled-job checks.",
    lede: "Healthchecks.io says 20 cron jobs are free with no credit card, and the software is open source so you can run it yourself. Cronitor's free plan covers 5 monitors, and the page says those plans include cron and heartbeat checks plus a basic status page.",
  },
  {
    slug: "better-stack-vs-checkly",
    left: "better-stack",
    right: "checkly",
    description: "Better Stack and Checkly compared on the free allowances their pricing pages list.",
    lede: "Better Stack's free personal plan lists 10 monitors and heartbeats and a block of logs, traces, and exceptions. Checkly's Hobby plan lists 10 uptime monitors and separate monthly caps for API check runs and browser check runs.",
  },
  {
    slug: "instatus-vs-atlassian-statuspage",
    left: "instatus",
    right: "atlassian-statuspage",
    description: "Instatus and Atlassian Statuspage compared on what their pages showed about a free plan.",
    lede: "Instatus's pricing page shows a free Starter plan with 15 monitors checked every 2 minutes. Atlassian's Statuspage product page describes a hosted incident page. Its pricing page did not include a readable plan table, so that free-plan row stays unknown.",
  },
  {
    slug: "instatus-vs-cachet",
    left: "instatus",
    right: "cachet",
    description: "Instatus and Cachet compared: a hosted status product and a self-hosted open-source one.",
    lede: "Instatus is a hosted product. Its pricing page shows a free plan with 15 monitors checked every 2 minutes. Cachet's GitHub page describes an open-source status page you run yourself, and it did not show a hosted plan.",
  },
  {
    slug: "grafana-cloud-vs-sentry",
    left: "grafana-cloud",
    right: "sentry",
    description: "Grafana Cloud and Sentry compared on the free plans their pricing pages described.",
    lede: "Grafana Cloud's pricing page says there is an always-free plan for personal projects and that there are no charges ever. The usage caps were not in the text we kept. Sentry's pricing page shows a free Developer plan for one user, with error monitoring, tracing, email alerts, and 10 custom dashboards.",
  },
  {
    slug: "hetzner-vs-digitalocean",
    left: "hetzner",
    right: "digitalocean",
    description: "Hetzner Cloud and DigitalOcean compared on whether a free server or free site was shown.",
    lede: "Hetzner's cloud pricing page lists paid servers and did not show a free server. It does say cloud servers come with free one-click apps. DigitalOcean's pricing page says you can deploy 3 static sites for free, and it did not describe a free virtual machine.",
  },
  {
    slug: "digitalocean-vs-vultr",
    left: "digitalocean",
    right: "vultr",
    description: "DigitalOcean and Vultr compared on the free allowances their pricing pages showed.",
    lede: "DigitalOcean's pricing page says 3 static sites are free, and it does not describe a free virtual machine. Vultr's pricing page lists paid compute. It says a standalone storage gateway is free and mentions promotional credits in the FAQ. It did not show a free virtual machine.",
  },
  {
    slug: "vultr-vs-linode",
    left: "vultr",
    right: "linode",
    description: "Vultr and Akamai Cloud (Linode) compared on what their pricing pages said about a free server.",
    lede: "Both pricing pages describe paid cloud compute and did not show a free virtual machine. Vultr says a standalone storage gateway is free. Akamai's Linode pricing page says managed Kubernetes has no per-cluster fee. Both FAQs mention promotional credits without publishing a standing free server.",
  },
  {
    slug: "netlify-vs-vercel",
    left: "netlify",
    right: "vercel",
    description: "Netlify and Vercel compared on the free hosting plans their pricing pages showed.",
    lede: "Netlify's pricing page shows a Free plan it describes as free forever for building and deploying, and it mentions unlimited deploy previews. Vercel's pricing page shows a Hobby plan at no monthly charge for importing a repository and deploying with automatic CI/CD.",
  },
  {
    slug: "vercel-vs-cloudflare",
    left: "vercel",
    right: "cloudflare",
    description: "Vercel and Cloudflare compared on the free hosting allowances their pages published.",
    lede: "Vercel's Hobby plan is a no-monthly-charge plan for deploying an app from a repository. Cloudflare's Workers docs say the default plan is free: 100,000 requests a day, 10 milliseconds of CPU per invocation, and static asset requests are free and unlimited.",
  },
  {
    slug: "render-vs-fly-io",
    left: "render",
    right: "fly-io",
    description: "Render and Fly.io compared on the free allowances their pricing pages described.",
    lede: "Render says static sites are free forever, and that a Hobby plan has no monthly charge plus compute, including a small full-stack app. Fly.io's docs say a new account starts on a Free plan with 1 US dollar of credit and no card, then 5 US dollars of usage a month after a card is added.",
  },
  {
    slug: "hostinger-vs-namecheap",
    left: "hostinger",
    right: "namecheap",
    description: "Hostinger and Namecheap shared hosting compared on whether a free plan was shown.",
    lede: "Hostinger's homepage advertises hosting plans and a free domain with selected plans. It did not show a free hosting plan. Namecheap's shared hosting page offers 30 days at no charge, one subscription per account, and marks that offer limited time.",
  },
];

for (const pair of comparisons) {
  if (pair.left === pair.right) throw new Error(`Comparison ${pair.slug} compares a service with itself`);
  requireService(pair.left);
  requireService(pair.right);
  const expected = `${pair.left}-vs-${pair.right}`;
  if (pair.slug !== expected) throw new Error(`Comparison slug ${pair.slug} should be ${expected}`);
  if (pair.lede.includes("$") || pair.description.includes("$")) throw new Error(`Comparison ${pair.slug} contains a dollar sign`);
}
