import { hostingCategoryNames } from "./categories.ts";
import { requireService } from "./services.ts";

export interface Comparison {
  slug: string;
  left: string;
  right: string;
  lede: string;
  description: string;
  /**
   * A short reading of the two rows, shown above the table.
   * Older pages leave this out and do not state a verdict.
   */
  verdict?: string;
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
    lede: "UptimeRobot's pricing page lists 50 monitors every 5 minutes. HetrixTools' homepage and pricing page say 15 uptime monitors are free forever and are checked every minute. HetrixTools also lists 15 server monitors and SSL monitoring on that free plan.",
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
    lede: "Instatus's pricing page shows a free Starter plan with 15 monitors checked every 2 minutes and one public status page. Atlassian Statuspage's pricing page shows a Free plan with 100 subscribers, 25 components, and two team members.",
  },
  {
    slug: "instatus-vs-cachet",
    left: "instatus",
    right: "cachet",
    description: "Instatus and Cachet compared: a hosted status product and a self-hosted open-source one.",
    lede: "Instatus is a hosted product. Its pricing page shows a free plan with 15 monitors checked every 2 minutes and one public status page. Cachet's GitHub page describes an open-source status page you run yourself, and it did not show a hosted plan.",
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
    lede: "Netlify's pricing page shows a Free plan it describes as free forever for building and deploying, with a 300 credit limit and unlimited deploy previews. Vercel's pricing page shows a Hobby plan at no monthly charge, with 100 GB of fast data transfer and 1 million CDN requests a month.",
    verdict: "Both pages show a plan at no monthly charge for a small site. Netlify Free is a 300-credit allowance: production deploys, bandwidth, and requests spend those credits, and the page says the free plan has hard monthly limits. Vercel Hobby lists 100 GB of fast data transfer and 1 million CDN requests a month, and says a Hobby account cannot buy extra usage past those caps. Read the column that matches how you deploy. Neither column is a ranking.",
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
    lede: "Hostinger's homepage advertises paid hosting plans and a free domain for 1 year with yearly plans. It did not show a free hosting plan. Namecheap's shared hosting page offers 30 days at no charge, one subscription per account, and marks that offer limited time.",
  },
  {
    slug: "hetzner-vs-ovhcloud",
    left: "hetzner",
    right: "ovhcloud",
    description: "Hetzner Cloud and OVHcloud VPS compared on the starting price and locations their pages listed.",
    lede: "Hetzner's pricing page lists Regular Performance shared servers from a monthly maximum of EUR 5.49 excluding VAT, and the locations doc names Germany, Finland, the United States, and Singapore. OVHcloud's English VPS page lists VPS-1 from USD 4.54 a month and says a weekly backup is included. It did not print a full city list in the text we kept.",
  },
  {
    slug: "hetzner-vs-scaleway",
    left: "hetzner",
    right: "scaleway",
    description: "Hetzner Cloud and Scaleway compared on European virtual servers and the starting prices their pages showed.",
    lede: "Both sell virtual servers in Europe. Hetzner also lists sites in the United States and Singapore, at different prices. Scaleway's availability page lists Paris, Amsterdam, Warsaw, and Milan. Scaleway's smallest listed instance is about EUR 0.43 a month before tax, and the page says storage and a public IPv4 are extra.",
  },
  {
    slug: "hetzner-vs-contabo",
    left: "hetzner",
    right: "contabo",
    description: "Hetzner Cloud and Contabo Cloud VPS compared on what each pricing page showed.",
    lede: "Hetzner lists a monthly maximum from EUR 5.49 excluding VAT for Regular Performance shared servers. Contabo shows Cloud VPS 4 at EUR 5.76 a month excluding VAT for the first 24 months, and says a setup fee applies on a monthly contract. Contabo's locations page names Germany, three US regions, the UK, Singapore, Tokyo, Sydney, and India.",
  },
  {
    slug: "hetzner-vs-upcloud",
    left: "hetzner",
    right: "upcloud",
    description: "Hetzner Cloud and UpCloud compared on starting price and listed data centers.",
    lede: "Hetzner's European starting figure is EUR 5.49 a month excluding VAT for Regular Performance. UpCloud's Starter table lists 1 GB at USD 3.50 a month, limited to five of that size, with prices excluding tax. UpCloud's data-center page lists sites in Europe, the United States, Singapore, and Sydney.",
  },
  {
    slug: "digitalocean-vs-linode",
    left: "digitalocean",
    right: "linode",
    description: "DigitalOcean and Akamai Cloud (Linode) compared on free allowances and whether a starting price was on the page.",
    lede: "DigitalOcean's Droplet page lists a Basic Droplet at USD 4 a month, and the general pricing page says 3 static sites are free. Akamai's Linode pricing page describes paid compute and did not show a free virtual machine or a clear starting price in the text we kept. Both list data centers in Europe, North America, and Asia-Pacific.",
  },
  {
    slug: "digitalocean-vs-lightsail",
    left: "digitalocean",
    right: "lightsail",
    description: "DigitalOcean Droplets and Amazon Lightsail compared on the smallest bundles their pricing pages listed.",
    lede: "DigitalOcean lists a Basic Droplet at USD 4 a month and says 3 static sites are free. Lightsail lists a Linux bundle with a public IPv4 address at USD 5 a month, and an IPv6-only bundle at USD 3.50. Lightsail's page says a free start exists under the AWS Free Tier but does not spell out the allowance.",
  },
  {
    slug: "vultr-vs-upcloud",
    left: "vultr",
    right: "upcloud",
    description: "Vultr and UpCloud compared on the smallest paid servers and the cities each page listed.",
    lede: "Vultr's pricing overview lists compute starting at USD 2.50 a month, across 34 named regions. UpCloud lists a 1 GB Starter server at USD 3.50 a month, limited to five of that size, in the cities on its data-center page. Neither page showed a free virtual machine.",
  },
  {
    slug: "ovhcloud-vs-scaleway",
    left: "ovhcloud",
    right: "scaleway",
    description: "OVHcloud VPS and Scaleway instances compared on the starting prices and location notes their pages gave.",
    lede: "OVHcloud lists VPS-1 from USD 4.54 a month with a weekly backup included, and did not print a full city list in the text we kept. Scaleway lists instances in Paris, Amsterdam, Warsaw, and Milan. Its smallest listed price is about EUR 0.43 a month before tax, with storage and a public IPv4 extra.",
  },
  {
    slug: "scaleway-vs-upcloud",
    left: "scaleway",
    right: "upcloud",
    description: "Scaleway and UpCloud compared on where the servers are and what the smallest listed price includes.",
    lede: "Scaleway's availability page is Europe only: Paris, Amsterdam, Warsaw, and Milan. UpCloud lists those kinds of cities plus the United States, Singapore, and Sydney. Scaleway's smallest figure excludes storage and a public IPv4. UpCloud's USD 3.50 Starter plan lists 10 GB of storage and says IPv4 is included.",
  },
  {
    slug: "contabo-vs-ovhcloud",
    left: "contabo",
    right: "ovhcloud",
    description: "Contabo and OVHcloud VPS compared on the entry plan each page showed.",
    lede: "Contabo shows Cloud VPS 4 at EUR 5.76 a month excluding VAT for a 24-month term, with a setup fee called out for monthly contracts. OVHcloud lists VPS-1 from USD 4.54 a month and says the weekly backup is included. Contabo names its cities. OVHcloud's VPS page did not print a full city list in the text we kept.",
  },
  {
    slug: "lightsail-vs-vultr",
    left: "lightsail",
    right: "vultr",
    description: "Amazon Lightsail and Vultr compared on the smallest server prices and the regions their pages named.",
    lede: "Lightsail's smallest Linux bundle with a public IPv4 address is USD 5 a month, with transfer that is halved in some named regions. Vultr's pricing overview lists compute starting at USD 2.50 a month. Vultr's region page names 34 cities. Lightsail's pricing page names its own region list.",
  },
  {
    slug: "oracle-cloud-vs-hetzner",
    left: "oracle-cloud",
    right: "hetzner",
    description: "Oracle Cloud Free Tier and Hetzner Cloud compared on a free virtual machine versus a paid one.",
    lede: "Oracle's Always Free docs describe AMD micro VMs and an Arm allowance in the account's home region, after a card check, and say an idle free instance may be reclaimed. Hetzner did not show a free server. Its pricing page starts at a paid monthly figure and names Germany, Finland, the United States, and Singapore.",
  },
  {
    slug: "netlify-vs-cloudflare",
    left: "netlify",
    right: "cloudflare",
    description: "Netlify and Cloudflare compared on the free allowances their pricing pages published.",
    lede: "Netlify's Free plan is a 300 credit allowance, with bandwidth and deploys charged in credits, and a global CDN. Cloudflare's Workers Free plan lists 100,000 requests a day and says static asset requests are free and unlimited. Neither page listed cities.",
  },
  {
    slug: "cloudflare-vs-github-pages",
    left: "cloudflare",
    right: "github-pages",
    description: "Cloudflare and GitHub Pages compared on free static hosting and the limits each docs page listed.",
    lede: "Both can publish a static site at no monthly charge. Cloudflare says static asset requests are free and unlimited, with a separate request quota when you add Workers. GitHub Pages limits a published site to 1 GB and sets a soft bandwidth limit of 100 GB a month, and says it is not for a store or commercial software as a service.",
  },
  {
    slug: "vercel-vs-render",
    left: "vercel",
    right: "render",
    description: "Vercel and Render compared on free plans, the first paid price, and where each page says the app runs.",
    lede: "Vercel Hobby is no monthly charge, with 100 GB of fast data transfer and 1 million CDN requests listed for the month, on a global network. Pro is USD 20 a month. Render's Hobby workspace is no monthly charge plus compute, with a Free instance at 512 MB RAM and a first paid web size at USD 7 a month. Render names Oregon, Ohio, Virginia, Frankfurt, and Singapore for services.",
  },
  {
    slug: "render-vs-railway",
    left: "render",
    right: "railway",
    description: "Render and Railway compared on free app hosting and the cities each docs page listed.",
    lede: "Render lists a free web instance with 512 MB RAM and a free Postgres size, on a Hobby workspace with no monthly fee. Railway's Free plan includes 5 US dollars of usage a month and sleeps services that have no outbound traffic. Railway names California, Virginia, Amsterdam, and Singapore. Render names Oregon, Ohio, Virginia, Frankfurt, and Singapore.",
  },
  {
    slug: "fly-io-vs-railway",
    left: "fly-io",
    right: "railway",
    description: "Fly.io and Railway compared on the free usage allowances their pricing pages described.",
    lede: "Fly.io's docs say a new account starts with 1 US dollar of credit and no card, then 5 US dollars of usage a month after a card is added. Railway's Free plan includes 5 US dollars of usage a month with no card, and services sleep when they send no outbound traffic. Both name regions in Europe, North America, and Asia-Pacific.",
  },
  {
    slug: "railway-vs-koyeb",
    left: "railway",
    right: "koyeb",
    description: "Railway and Koyeb compared on whether a free app plan was shown.",
    lede: "Railway's pricing page shows a Free plan with a monthly usage credit and no credit card. Koyeb's pricing page shows Pro at USD 29 a month plus compute, and a Postgres size labeled free for 5 hours. A lasting free web service was not clear on Koyeb's page, so that row stays unknown.",
  },
  {
    slug: "supabase-vs-neon",
    left: "supabase",
    right: "neon",
    description: "Supabase and Neon compared on the free Postgres allowances their pricing pages listed.",
    lede: "Supabase's Free plan lists 2 active projects and 500 MB of database, and says a free project pauses after a week of inactivity. Neon's Free plan lists 100 projects, 1 GB of storage per project, and compute that scales to zero. Neon says the free plan needs no card. Both are databases, not website hosts, and both list AWS regions.",
  },
  {
    slug: "siteground-vs-dreamhost",
    left: "siteground",
    right: "dreamhost",
    description: "SiteGround and DreamHost shared hosting compared on the introductory prices and what each page said about locations.",
    lede: "SiteGround shows StartUp at USD 2.99 a month for the first term, renewing at USD 17.99 a month. Its knowledge base names 11 data centers. DreamHost shows Web Hosting Launch at USD 2.89 a month for the first year, then USD 10.99. It says there are multiple data centers and does not name them.",
  },
  {
    slug: "kinsta-vs-cloudways",
    left: "kinsta",
    right: "cloudways",
    description: "Kinsta and Cloudways compared on managed WordPress and the starting prices their pricing pages showed.",
    lede: "Kinsta is managed WordPress. The entry plan is shown at USD 35 a month after a first month at no charge, and the docs list 30 data centers. Cloudways manages WordPress and PHP apps on a cloud you pick. With DigitalOcean selected, the page shows USD 14 a month for a 1 GB server. Cloudways does not list its own cities.",
  },
  {
    slug: "hostinger-vs-siteground",
    left: "hostinger",
    right: "siteground",
    description: "Hostinger and SiteGround compared on whether a starting price and a location list were on the pages we read.",
    lede: "Hostinger's pricing page lists Premium from USD 2.99 a month on a prepaid term, renewing at USD 10.99. A support article lists web and cloud locations in Europe, the United States, Asia, and Brazil. SiteGround prints an introductory StartUp price and names its data centers in a knowledge-base article.",
  },
  {
    slug: "namecheap-vs-dreamhost",
    left: "namecheap",
    right: "dreamhost",
    description: "Namecheap and DreamHost shared hosting compared on the trial and the first-year price their pages showed.",
    lede: "Namecheap offers 30 days at no charge, one subscription per account, marked limited time, and the page we read did not name a data center. DreamHost shows a first-year price and a renewal price, and says the plan includes SSL. It mentions multiple data centers without naming the cities.",
  },
  {
    slug: "better-stack-vs-statuscake",
    left: "better-stack",
    right: "statuscake",
    description: "Better Stack and StatusCake compared on the free plans their pricing pages showed.",
    lede: "Both pricing pages show a free plan that includes 10 monitors. The other items each page lists are not the same, and the table repeats only that text.",
    verdict: "Better Stack's free plan is for personal projects and lists 10 monitors and heartbeats plus one status page. StatusCake's free plan lists 10 uptime monitors at a 5-minute interval, plus one page-speed monitor, one domain monitor, and one SSL monitor. Read the column that matches the check you need. Neither column is a ranking.",
  },
  {
    slug: "uptimerobot-vs-oh-dear",
    left: "uptimerobot",
    right: "oh-dear",
    description: "UptimeRobot and Oh Dear compared on a free plan versus a time-limited trial.",
    lede: "UptimeRobot's pricing page shows a free plan and says no credit card is required. Oh Dear's homepage shows a 10-day trial and did not show a permanent free plan.",
    verdict: "UptimeRobot's pricing page shows a free plan you can keep: 50 monitors, a 5-minute interval, and one basic status page, with no credit card required. Oh Dear's homepage shows a 10-day trial of all features and did not show a permanent free plan. Read UptimeRobot when you want a free plan that stays, and Oh Dear when you are comparing a short trial. Neither column is a ranking.",
  },
  {
    slug: "uptime-kuma-vs-uptimerobot",
    left: "uptime-kuma",
    right: "uptimerobot",
    description: "Uptime Kuma and UptimeRobot compared on self-hosting versus a hosted free plan.",
    lede: "Uptime Kuma is software you run yourself. UptimeRobot is a hosted monitor whose pricing page shows a free plan. The table is those two rows, not a load test.",
    verdict: "Uptime Kuma is software you run yourself. Its README describes a self-hosted monitor, and no hosted plan was shown. UptimeRobot is a hosted service whose free plan lists 50 monitors and one basic status page. Choose Uptime Kuma when you will run the monitor, and UptimeRobot when you want the checks done on someone else's servers. Neither column is a ranking.",
  },
];

export function comparisonTopic(pair: Comparison): "hosting" | "monitoring" {
  const left = requireService(pair.left);
  const right = requireService(pair.right);
  return hostingCategoryNames.has(left.category) || hostingCategoryNames.has(right.category) ? "hosting" : "monitoring";
}

const comparisonSlugs = new Set<string>();
for (const pair of comparisons) {
  if (pair.left === pair.right) throw new Error(`Comparison ${pair.slug} compares a service with itself`);
  requireService(pair.left);
  requireService(pair.right);
  const expected = `${pair.left}-vs-${pair.right}`;
  if (pair.slug !== expected) throw new Error(`Comparison slug ${pair.slug} should be ${expected}`);
  if (comparisonSlugs.has(pair.slug)) throw new Error(`Duplicate comparison slug ${pair.slug}`);
  comparisonSlugs.add(pair.slug);
  if (`${pair.lede} ${pair.description} ${pair.verdict ?? ""}`.includes("$")) throw new Error(`Comparison ${pair.slug} contains a dollar sign`);
}
