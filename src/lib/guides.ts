import { checkBySlug } from "./checks.ts";
import { collectionServices, collections } from "./collections.ts";
import { requireService, servicesInCategory } from "./services.ts";
import type { Service } from "./types.ts";

export interface GuideSection {
  h: string;
  p?: string[];
  ul?: string[];
  ol?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  h1: string;
  description: string;
  lede: string;
  /** Extra pages to offer under the introduction. */
  links?: { href: string; label: string }[];
  sections: GuideSection[];
  tableTitle: string;
  serviceIds?: string[];
  category?: string;
  collectionSlug?: string;
  /** When set, the guide lists these browser checks instead of a service table. */
  checkSlugs?: string[];
  /** Checks to link under the service table. */
  alsoCheckSlugs?: string[];
  related: string[];
}

export const guides: Guide[] = [
  {
    slug: "set-up-free-uptime-monitoring",
    title: "How to set up free uptime monitoring | StatusHelm",
    h1: "How to set up free uptime monitoring",
    description: "A plain-language setup for a free uptime check: what it does, what to type, and what it cannot see.",
    lede: "An uptime monitor asks your website, on a timer, whether it still answers. If the check fails, it emails you. Several vendors show a free plan. You can start with one URL.",
    links: [
      { href: "/roundups/best-free-uptime-monitoring/", label: "Best free uptime monitoring" },
      { href: "/roundups/uptime-monitoring-alternatives/", label: "Uptime monitoring alternatives" },
    ],
    sections: [
      {
        h: "What you are actually buying, even on a free plan",
        ul: [
          "A check from the vendor's servers, not from your laptop. If the site is down only on your home connection, the monitor may still say it is up.",
          "A timer. Free plans we checked were often every 5 minutes, sometimes every 1 or 2. A one-minute outage can fall between checks.",
          "An alert. Email is the usual free channel. SMS and phone calls are often left off the free plan or sold as credits. Read the row before you rely on a text message.",
        ],
      },
      {
        h: "Set up the first monitor",
        ol: [
          "Pick a vendor whose page shows a free plan. The table below is alphabetical and links to the page we read.",
          "Create the account with an email address you will still have next year.",
          "Add one address, usually the home page with https:// in front. Use the address your visitors use.",
          "Leave the interval at the fastest the free plan allows. Do not pay just to make the first test faster.",
          "Send a test alert if the product has that button. Then break the address on purpose (add a letter) only if you are comfortable doing that, confirm the alert, and fix the address.",
          "Turn the monitor off, or use a maintenance window, before a planned deploy. Otherwise you will train yourself to ignore the email.",
        ],
      },
      {
        h: "Add two more checks when the first one is boring",
        ul: [
          "The address people hit if they forget the www, or the other way around, if that name is supposed to work.",
          "A page that must stay up for the business, such as sign-in or checkout, if a failed home page is not the only way the site can be 'down'.",
          "A certificate expiry check, if the free plan includes one. StatusCake's free plan lists an SSL monitor. UptimeRobot's pricing page says SSL monitoring is only on paid plans. The rows record that difference.",
        ],
      },
      {
        h: "What a green check does not mean",
        p: [
          "It does not mean the page is fast, correct, or safe. A monitor can get HTTP 200 from a page that says 'we are down' in the text, unless you also look for a word on the page. It does not see your office Wi-Fi. It does not replace a status page, which is how you tell visitors what is going on.",
        ],
      },
    ],
    tableTitle: "Hosted monitors with a free plan on their own page",
    collectionSlug: "free-hosted-uptime",
    related: ["make-a-status-page", "when-a-site-is-down", "read-an-uptime-percentage"],
  },
  {
    slug: "make-a-status-page",
    title: "How to make a status page | StatusHelm",
    h1: "How to make a status page",
    description: "How to publish a simple status page, what to list on it, and how to write an update people can trust.",
    lede: "A status page is a single public page that says what is working. When something breaks, you update it so people do not have to guess, and so you are not answering the same email fifty times.",
    links: [
      { href: "/roundups/best-free-status-page-tools/", label: "Best free status page tools" },
    ],
    sections: [
      {
        h: "Decide who it is for",
        p: [
          "If your visitors are the public, the page can be short: website, sign-in, payments. If the readers are other companies that depend on your API, name the API separately from the website. Do not list every internal server. List the things a reader would notice.",
        ],
      },
      {
        h: "Three ways to publish one",
        ul: [
          "Use the status page that comes with a monitor. UptimeRobot's free plan lists one basic status page. Better Stack's free plan lists one status page. Cronitor's free plan lists a basic status page.",
          "Use a product whose main job is the status page. Instatus's pricing page shows a free plan with monitors. Atlassian Statuspage is the well-known hosted product; its pricing table did not render for us, so we do not claim it is free.",
          "Run the page yourself. Cachet is an open-source status page. You need a server and you do the updates of the software.",
        ],
      },
      {
        h: "Write an update people can use",
        ol: [
          "Say what is broken in the words a customer would use.",
          "Say who is affected, and who is not, if you know.",
          "Say what you are doing now, even if that is 'we are still looking'.",
          "Say when the next update will be. Then post it, including 'no change'.",
          "When it is over, say it is over. A page stuck on 'investigating' from last month is worse than no page.",
        ],
      },
      {
        h: "After the incident",
        p: [
          "Keep a longer note for yourself: timeline, cause if you found one, and what will change. The incident note generator on this site builds that draft in your browser. The public status page only needs the short version.",
        ],
      },
    ],
    tableTitle: "Status pages in this directory",
    collectionSlug: "free-status-page",
    related: ["set-up-free-uptime-monitoring", "write-an-incident-note", "when-a-site-is-down"],
  },
  {
    slug: "when-a-site-is-down",
    title: "What to check when a website is down | StatusHelm",
    h1: "What to check when a website is down",
    description: "A short order of checks when a site will not load: your connection, DNS, the certificate, and the HTTP status.",
    lede: "If a website will not load, check in this order: another network, DNS, the certificate date, the HTTP status, then the domain expiry. Most reports are one of those, not a mystery outage.",
    sections: [
      {
        h: "1. Is it only you?",
        p: [
          "Try another network if you can: a phone off Wi-Fi is enough. Ask one other person. A monitor in another country, if you already have one, answers a different question from your laptop. This site cannot see the site from anywhere except your browser and the single public lookup named on the HTTP check.",
        ],
      },
      {
        h: "2. Does the name still point somewhere?",
        p: [
          "Open the DNS lookup and ask for A and AAAA records. If both resolvers say NXDOMAIN, the name is not in DNS. If they return an address, the name is at least published. NS records tell you which servers answer for the domain. If you changed name servers recently, an old answer can linger until its time-to-live runs out. The lookup shows that TTL in seconds.",
        ],
      },
      {
        h: "3. Is the certificate still valid?",
        p: [
          "Open the certificate check. Read the not-after date. If it is in the past, browsers will warn or refuse the site even though the server is running. Also read the names. If you opened www and the certificate only lists the name without www, that mismatch is the warning.",
        ],
      },
      {
        h: "4. What status did the server send?",
        p: [
          "Open the HTTP check. The lookup section shows the status line a public service got back, including a redirect if that service included one. 200 means it answered. 301 or 302 means it sent people elsewhere: follow the Location header and check that address too. 502, 503, and 504 mean a server in the chain failed or timed out. The status code guide spells these out.",
          "The browser section on the same page is honest about a limit: your browser often cannot read another site's status code. When that happens, the page says the code is hidden. It does not invent a 200.",
        ],
      },
      {
        h: "5. Did the domain itself lapse?",
        p: [
          "Open the registration lookup and read the expiration event if the registry published one. A domain that was not renewed stops resolving no matter how healthy the server is. The registry's record is the one to trust, and some registries do not let a browser read it. The page will say so.",
        ],
      },
      {
        h: "6. Tell people, then look at the last change",
        p: [
          "If others are affected, post a status update before you finish the diagnosis. Then think about the last change: a deploy, a DNS edit, a certificate upload, a host's own incident. The host's status page, if they have one, is worth opening. Our directory links to each host's own site.",
        ],
      },
    ],
    tableTitle: "Checks on this site, in the order above",
    checkSlugs: ["dns-lookup", "tls-certificate", "http-check", "domain-registration", "status-codes"],
    related: ["set-up-free-uptime-monitoring", "make-a-status-page", "vps-vs-managed-hosting"],
  },
  {
    slug: "vps-vs-managed-hosting",
    title: "VPS, managed hosting, or static hosting | StatusHelm",
    h1: "VPS, managed hosting, or static hosting",
    description: "A plain comparison of a virtual server, shared or managed hosting, and static hosting, without a ranking.",
    lede: "The question is who does the work at 2 a.m. A virtual server gives you a machine. Managed and static hosting take that work on, and they take some control with it. The chooser on the hosting page walks the same choice from your answers and does not save them.",
    links: [
      { href: "/hosting/chooser/", label: "Which hosting fits me?" },
      { href: "/hosting/", label: "Hosting hub" },
    ],
    sections: [
      {
        h: "Shared hosting",
        p: [
          "You get a panel, a place for files, and usually email and a certificate on a server used by other customers. You do not patch the operating system. Namecheap's shared hosting page shows a 30-day trial, one per account, marked limited time. Hostinger's homepage advertises paid plans and a free domain with selected plans. It did not show a free hosting plan.",
        ],
      },
      {
        h: "A virtual server (a VPS)",
        p: [
          "Hetzner, DigitalOcean, Vultr, and Akamai Cloud (Linode) sell this kind of machine. You pick a size, you get an address, and you install the system. You also install updates, backups, and a firewall, or you pay someone to. None of those four pricing pages showed a free virtual machine. DigitalOcean's page does say 3 static sites are free, which is a different product from a Droplet.",
        ],
      },
      {
        h: "A platform that deploys the app",
        p: [
          "Netlify, Vercel, Render, Fly.io, Cloudflare, and GitHub Pages sit in between. You connect a repository or hand them the app. They run it. Free allowances exist and they differ: static files, a small app, or a monthly usage credit. Read the row. A free database or a free virtual machine is a separate question, and several pages do not include one.",
        ],
      },
      {
        h: "Questions that decide it",
        ol: [
          "Do you need to log in to the machine and install your own software? If yes, you want a virtual server. If no, a platform or shared hosting is less work.",
          "Is the site a pile of files, or an application with a database? Files fit static hosting. An application needs a host that runs it, and a place for the data.",
          "Who gets the alert when it breaks? A virtual server does not page you unless you add a monitor. Set that up the same day. The free uptime guide is the short version.",
          "Can you leave? Keep a copy of the files and a note of the DNS records. The domain registrar, the DNS host, and the website host can be three different companies. Moving one does not have to mean moving all three.",
        ],
      },
    ],
    tableTitle: "Hosting providers in this directory",
    serviceIds: ["hetzner", "digitalocean", "vultr", "linode", "ovhcloud", "scaleway", "upcloud", "contabo", "oracle-cloud", "lightsail", "cloudflare", "netlify", "vercel", "render", "fly-io", "railway", "koyeb", "github-pages", "hostinger", "namecheap", "siteground", "dreamhost", "kinsta", "cloudways", "supabase", "neon"],
    related: ["choose-hosting-for-a-small-business", "free-hosting-tiers", "move-a-site", "set-up-free-uptime-monitoring"],
  },
  {
    slug: "read-an-uptime-percentage",
    title: "What 99.9% uptime actually means | StatusHelm",
    h1: "What an uptime percentage means",
    description: "How to turn 99.9% and the other common targets into minutes of downtime, and what a monitor's percentage is not.",
    lede: "A percentage hides the clock. 99.9% of a 30-day month is 43.2 minutes. That is the whole allowance, for the whole site, for the whole month.",
    links: [
      { href: "/tools/sla-calculator/", label: "Uptime and downtime calculator" },
      { href: "#chart", label: "Downtime chart" },
    ],
    sections: [
      {
        h: "The arithmetic",
        p: [
          "Take the length of the period in minutes. A 30-day month is 43,200 minutes. The downtime allowance is the part you did not promise. At 99.9% you did not promise 0.1%, and 0.1% of 43,200 is 43.2 minutes. At 99.99% it is 4.32 minutes. At 99% it is 432 minutes, which is 7 hours and 12 minutes. The calculator on this site does this for a day, a week, a 30-day month, a 31-day month, and a year. Months are not all 30 days, so the page lists both.",
        ],
      },
      {
        h: "A promise, a target, and a measurement are three different things",
        ul: [
          "A contract (sometimes called an SLA) says what the provider owes you if they miss a number, often as credit on a bill. Read their contract. This site does not copy those terms.",
          "A target you set for yourself is a goal. Missing it is information, not an invoice.",
          "A monitor's uptime percentage is the share of its checks that passed. If it checks every 5 minutes, it did not see a 2-minute failure. If it checks from one city, it did not see a failure that only hit another.",
        ],
      },
      {
        h: "Use the number before you print it on a status page",
        p: [
          "If you tell customers '99.9%', be ready for them to do this arithmetic. If you have not measured anything yet, do not print a number. 'We post incidents on this page' is a clearer promise than a percentage you cannot keep.",
        ],
      },
    ],
    tableTitle: "Where the calculator and the monitors fit",
    collectionSlug: "free-hosted-uptime",
    alsoCheckSlugs: ["sla-calculator"],
    related: ["set-up-free-uptime-monitoring", "make-a-status-page", "write-an-incident-note"],
  },
  {
    slug: "write-an-incident-note",
    title: "How to write an incident note | StatusHelm",
    h1: "How to write an incident note",
    description: "What to put in a short public update and a longer note after a site breaks, with a generator that stays in the browser.",
    lede: "People want to know if it is still broken, whether it hit them, and whether it will happen again. They do not need a transcript of the chat.",
    sections: [
      {
        h: "During the incident",
        ol: [
          "Post a status update within a few minutes, even if it only says you are looking.",
          "Name the impact in the customer's words: 'sign-in is failing', not the name of a server.",
          "Give a time for the next update and keep it.",
        ],
      },
      {
        h: "After it is over",
        ul: [
          "A timeline with the timezone written down.",
          "What users saw, which can differ from what the logs saw.",
          "What you found. If you do not know, write that the cause is not known yet.",
          "What you changed, or what you will change, with an owner. A note with no owner is a wish.",
        ],
      },
      {
        h: "Leave these out of the public note",
        ul: [
          "A person's name as the cause.",
          "Customer data, keys, or anything an attacker could use.",
          "A percentage you have not measured. Link the uptime guide if you want the arithmetic.",
        ],
      },
      {
        h: "Use the generator, then edit it",
        p: [
          "The incident note generator turns the form into Markdown you can copy. It does not send the text anywhere. Delete the lines you do not mean. The template is a reminder, not a policy.",
        ],
      },
    ],
    tableTitle: "Status pages you can post the short version on",
    collectionSlug: "free-status-page",
    related: ["make-a-status-page", "when-a-site-is-down", "read-an-uptime-percentage"],
  },
  {
    slug: "choose-hosting-for-a-small-business",
    title: "How to choose hosting for a small business site | StatusHelm",
    h1: "How to choose hosting for a small business site",
    description: "A plain way to pick hosting for a small business website: the kind of site, who does the updates, and what to check after you buy.",
    lede: "A small business site usually needs a name people can type, a certificate so the browser does not warn them, and a person who notices when it breaks. The hosting plan is the part that serves the pages. It is not the domain registration, and it is not the monitoring.",
    links: [
      { href: "/hosting/chooser/", label: "Which hosting fits me?" },
      { href: "/hosting/", label: "Hosting hub" },
    ],
    sections: [
      {
        h: "Start from the site you actually have",
        ul: [
          "A brochure of a few pages, with no shop and no customer log-in, can be static files or a simple shared plan.",
          "A WordPress site, including most pages a designer hands you, fits shared hosting or managed WordPress. A virtual server also works if someone will update it.",
          "A custom app, a booking tool with its own database, or an API needs an app platform or a virtual server, plus a place for the data.",
        ],
      },
      {
        h: "Decide who is on call",
        p: [
          "If the answer is 'nobody here logs into a server', do not buy a virtual server because the first year looks cheap. Shared hosting, managed WordPress, static hosting, and app platforms exist so the company patches the machine.",
          "If someone on the team already runs servers, a virtual server is a fair choice. Write down who installs updates. A cheap server with no owner becomes an outage later.",
        ],
      },
      {
        h: "Read the price the way the page wrote it",
        p: [
          "Some pages show a first-year or first-term price and a higher renewal. SiteGround and DreamHost both print both numbers. Copy the renewal into your notes. A starting price on this site is only the figure that was on the vendor's pricing page on the date we checked. If we did not see one, the row leaves it out.",
          "A free plan is a real option for a draft or a tiny site. Read the limits. GitHub's docs say GitHub Pages is not for an online store or commercial software as a service. A business that takes orders should not plan to live there.",
        ],
      },
      {
        h: "Pick a location you can explain",
        p: [
          "If your customers are in one country, a data center in that region is a reasonable default. The hosting pages here copy the cities each vendor listed. They do not measure which one is faster from your office.",
          "The domain, the DNS, and the website can be three different companies. You can move the site later without moving the name, if you keep the DNS records written down. The guide on pointing a domain is the short version.",
        ],
      },
      {
        h: "Before you pay",
        ol: [
          "Use the chooser if you want a short list. It stays in the browser and stores nothing.",
          "Open two comparison pages for the names you are considering. They repeat the facts. They do not pick a winner.",
          "Check that the plan includes a certificate, or that you know how to add one. Then decide who will watch the site after launch. A new host does not email you when your own site fails unless you add a monitor.",
        ],
      },
    ],
    tableTitle: "Hosting providers in this directory",
    serviceIds: ["hetzner", "digitalocean", "vultr", "linode", "ovhcloud", "scaleway", "upcloud", "contabo", "oracle-cloud", "lightsail", "cloudflare", "netlify", "vercel", "render", "fly-io", "railway", "koyeb", "github-pages", "hostinger", "namecheap", "siteground", "dreamhost", "kinsta", "cloudways", "supabase", "neon"],
    alsoCheckSlugs: ["dns-lookup", "tls-certificate", "sla-calculator"],
    related: ["vps-vs-managed-hosting", "free-hosting-tiers", "move-a-site", "point-a-domain"],
  },
  {
    slug: "move-a-site",
    title: "Moving a site to a new host | StatusHelm",
    h1: "Moving a site to a new host",
    description: "A step-by-step move to a new host: copy the site, test it, then change DNS, and watch it afterwards.",
    lede: "Move the files first and the name last. Visitors should keep reaching the old site until the new one answers correctly. Then point the domain, and then watch it.",
    links: [
      { href: "/hosting/", label: "Hosting hub" },
      { href: "/guides/point-a-domain/", label: "Point a domain at a new host" },
    ],
    sections: [
      {
        h: "Write down what you have",
        ol: [
          "The domain registrar: the company you pay for the name. It may not be the host.",
          "Where DNS is edited. That is often the registrar, sometimes the host, sometimes a third company. The name servers (NS records) tell you who answers.",
          "The files, the database if there is one, and the email. Email often breaks in a move because nobody copied the MX records.",
          "The certificate. Many hosts issue a new one after the name points at them. Until then, test on the temporary address the new host gives you.",
        ],
      },
      {
        h: "Copy the site while the old one still serves visitors",
        ol: [
          "On WordPress, use the host's migrator if they offer one, or export the files and the database. SiteGround's page says the first migration is free. DreamHost's page describes a WordPress plugin and a manual path for other sites. Read the host you picked.",
          "On a static site, upload the same files, or connect the same repository.",
          "On a virtual server, install the system on the new machine and copy the app and the data. Do not cancel the old server yet.",
          "Open the new site on the temporary address. Click the pages a customer uses: home, contact, sign-in, checkout if you have one.",
        ],
      },
      {
        h: "Lower the old DNS timer, then switch",
        p: [
          "A DNS record has a time-to-live, the number of seconds a resolver may remember it. If that number is large, some visitors will keep the old address for hours after you change it. A day or two before the move, set a shorter value if you can, such as 300 seconds. The DNS lookup on this site shows the value a public resolver has.",
          "When the new site works, change the A or AAAA record, or the CNAME, to the new host. Change only the website records. Leave MX and the mail-related TXT records alone unless you meant to move email too.",
          "Wait. Some resolvers will still show the old address until the previous time-to-live runs out. Check from the DNS lookup, and ask one person on another network to open the site.",
        ],
      },
      {
        h: "Check the certificate and the status line",
        p: [
          "After the name points at the new host, open the certificate check. Read the not-after date and the names. A certificate that does not list your name, or that is still the old host's certificate, is a warning visitors will see.",
          "Open the HTTP check on the public address. You want a normal answer, or a redirect you intended, not a 500. The status code guide is the list of numbers.",
        ],
      },
      {
        h: "Watch it, then cancel the old host",
        ol: [
          "Add an uptime monitor the same day, even a free one. The new host's own status page tells you about their outage. It does not tell you that your site is the thing that is down. The free uptime guide is the short setup.",
          "Keep the old host for a few days, until you have seen the new site answer and you have a copy of the files stored somewhere that is not only the new server.",
          "Then cancel. A virtual server keeps billing until you delete it. Hetzner's docs say a powered-off server is still billed. Read the host you are leaving before you assume 'off' means 'free'.",
        ],
      },
    ],
    tableTitle: "Checks to use during the move",
    checkSlugs: ["dns-lookup", "tls-certificate", "http-check", "sla-calculator"],
    related: ["point-a-domain", "choose-hosting-for-a-small-business", "set-up-free-uptime-monitoring", "when-a-site-is-down"],
  },
  {
    slug: "point-a-domain",
    title: "Point a domain at a new host | StatusHelm",
    h1: "Pointing a domain at a new host",
    description: "How DNS points a domain at a website host: A, AAAA, CNAME, and name servers, in plain language.",
    lede: "The domain is the name. The host is the machine that serves the site. Pointing the name at the host is a DNS edit. It is not a second copy of the website.",
    links: [
      { href: "/tools/dns-lookup/", label: "DNS lookup" },
      { href: "/guides/move-a-site/", label: "Moving a site to a new host" },
    ],
    sections: [
      {
        h: "Three companies, sometimes one",
        p: [
          "The registrar sells the name and tells the world which name servers answer for it. The DNS host is those name servers: it holds the records. The website host serves the pages. They can be the same company. When they are not, editing the website panel does not change DNS, and editing DNS does not upload your files.",
        ],
      },
      {
        h: "Which record to change",
        ul: [
          "An A record is an IPv4 address. An AAAA record is an IPv6 address. Use these when the host gives you an address.",
          "A CNAME is an alias to another name. Hosts that sit behind a network, including many static and app platforms, give you a name to alias, not an address. Do not put a CNAME on the bare domain (the name with no www) unless the host's docs say their DNS supports that. Many do not.",
          "Name servers (NS) are the bigger switch: you hand the whole DNS zone to the new company. Do that only when you mean to move every record, including mail. Copy the old records first.",
        ],
      },
      {
        h: "A safe order",
        ol: [
          "At the new host, add the domain and note the address or the target name they give you.",
          "Open the DNS lookup here and write down the current A, AAAA, CNAME, MX, and NS answers, including the time-to-live.",
          "In the DNS panel that actually answers (check the NS records if you are unsure), change the website record. Leave MX, and the TXT records a mail provider asked for, as they are.",
          "Wait out the old time-to-live. Look up the name again. When the new address is what you see, test the site and the certificate.",
          "If the site is a store or a log-in, add a monitor after the switch. DNS being right does not mean the app is healthy.",
        ],
      },
      {
        h: "What this page will not do",
        p: [
          "It will not log into your registrar. The steps above are the shape of the job. The labels in the panel belong to that company. If a record you need is missing from their docs, stop and ask them, rather than guessing a value.",
        ],
      },
    ],
    tableTitle: "Lookups that show whether the name moved",
    checkSlugs: ["dns-lookup", "tls-certificate", "http-check"],
    related: ["move-a-site", "when-a-site-is-down", "choose-hosting-for-a-small-business", "vps-vs-managed-hosting"],
  },
  {
    slug: "free-hosting-tiers",
    title: "Free hosting tiers and their limits | StatusHelm",
    h1: "Free hosting tiers and their limits",
    description: "What the free hosting plans in this directory actually include, and the limits their own pages listed.",
    lede: "Free means the page showed a plan at no charge. It does not mean unlimited, and it does not mean the plan is a good fit for a shop or a busy app. The numbers below are the ones those pages printed.",
    links: [
      { href: "/hosting/chooser/", label: "Which hosting fits me?" },
      { href: "/collections/free-hosting-allowance/", label: "Free hosting allowances" },
    ],
    sections: [
      {
        h: "Static files",
        ul: [
          "Cloudflare's Workers docs say static asset requests are free and unlimited. Workers themselves include 100,000 requests a day and 10 milliseconds of CPU per invocation on the free plan.",
          "GitHub Pages is included with GitHub Free for public repositories. The limits page says a published site may be no larger than 1 GB, sets a soft bandwidth limit of 100 GB a month, and says Pages is not for an online business, a store, or commercial software as a service.",
          "Netlify's Free plan lists 300 credits. Production deploys, bandwidth, and web requests spend those credits. The page still calls the plan free.",
          "Vercel Hobby lists 100 GB of fast data transfer a month and 1 million CDN requests a month, at no monthly charge. Render lists a free web instance with 512 MB of RAM, and a Hobby workspace at no monthly charge plus compute.",
          "DigitalOcean's pricing page says 3 static sites are free. That is separate from a Droplet, which is paid.",
        ],
      },
      {
        h: "Apps and small databases",
        ul: [
          "Railway's Free plan includes 5 US dollars of usage a month and no credit card. Services sleep after a few minutes without outbound traffic. The page says managed databases start on the paid Hobby plan.",
          "Fly.io's docs say a new account gets 1 US dollar of credit with no card, then 5 US dollars of usage a month after you add a card.",
          "Supabase's Free plan lists 2 active projects and 500 MB of database, and says a free project pauses after a week of inactivity.",
          "Neon's Free plan lists 100 projects and 1 GB of storage per project, needs no card, and scales compute to zero. Hitting the monthly compute or transfer limit suspends compute until the next period. The data stays.",
        ],
      },
      {
        h: "A free virtual machine is rarer",
        p: [
          "Oracle's Always Free docs describe micro and Arm compute in the home region, after a card is checked, plus a 30-day credit. The same docs say an idle free instance may be reclaimed. Hetzner, Vultr, UpCloud, Scaleway, Contabo, and the Akamai Linode pricing page did not show a free server.",
          "A trial is not a free plan. Namecheap's shared hosting page offers 30 days at no charge, one per account, marked limited time. Kinsta's entry plan shows a first month at no charge and then a monthly price.",
        ],
      },
      {
        h: "After you use one",
        p: [
          "Put a monitor on the address if anyone else depends on it. A free host can sleep, pause, or reclaim an idle machine, and you will not hear about it from the host's marketing page. The uptime calculator is how to turn a promise such as 99.9 percent into minutes. The free uptime guide is how to get an email when the check fails.",
        ],
      },
    ],
    tableTitle: "Providers whose pages show a free hosting allowance",
    collectionSlug: "free-hosting-allowance",
    alsoCheckSlugs: ["sla-calculator", "http-check"],
    related: ["vps-vs-managed-hosting", "choose-hosting-for-a-small-business", "set-up-free-uptime-monitoring", "read-an-uptime-percentage"],
  },
  {
    slug: "http-502-503-504",
    title: "HTTP 502, 503, and 504: what they mean | StatusHelm",
    h1: "What HTTP 502, 503, and 504 mean",
    description: "A plain reading of 502 Bad Gateway, 503 Service Unavailable, and 504 Gateway Timeout, with a worked check order.",
    lede: "502, 503, and 504 all mean a visitor did not get the page. They are not the same failure. 502 is a bad answer from the server behind a gateway. 503 is the site saying it cannot answer right now. 504 is a gateway that waited too long.",
    links: [
      { href: "/tools/status-codes/", label: "Status code guide" },
      { href: "/tools/http-check/", label: "HTTP status and headers" },
    ],
    sections: [
      {
        h: "The short difference",
        ul: [
          "502 Bad Gateway: a server in the middle got a bad answer from the server behind it. The front door answered. The app behind it did not give a usable reply.",
          "503 Service Unavailable: the site is temporarily unable to answer, often because it is overloaded or down for maintenance. A Retry-After header, when present, is the wait the server asked for.",
          "504 Gateway Timeout: a server in the middle waited too long for the server behind it. The request may still be running on the origin, or the origin may be stuck.",
        ],
      },
      {
        h: "A worked check",
        ol: [
          "Open the HTTP check and paste the address visitors use, including https://.",
          "Read the lookup section. If the status line is 502, 503, or 504, that is the code the public lookup received. The browser section may hide the code; that hide is not a different diagnosis.",
          "If you see 503, look for a maintenance page or a host status page. If you see 502 or 504, the host or a proxy in front of the app is the first place to look.",
          "Check DNS and the certificate only after the status line. A name that does not resolve, or a certificate warning, is a different failure from a 5xx.",
        ],
      },
      {
        h: "What these codes are not",
        p: [
          "They are not a 404. A 404 means there is no page at that address. They are not proof that every visitor saw the same code. After the site answers again, the incident-note generator can draft what visitors saw.",
        ],
      },
    ],
    tableTitle: "Checks to open after a 5xx",
    checkSlugs: ["http-check", "status-codes", "dns-lookup", "tls-certificate"],
    related: ["when-a-site-is-down", "write-an-incident-note", "set-up-free-uptime-monitoring"],
  },
  {
    slug: "read-security-headers",
    title: "How to read website security headers | StatusHelm",
    h1: "How to read website security headers",
    description: "What HSTS, CSP, and X-Frame-Options do, how to copy your own headers, and how to read a missing header without treating it as a grade.",
    lede: "HTTP security headers are labels on a response. HSTS tells the browser to stay on HTTPS. Content-Security-Policy lists where the page may load scripts and other pieces from. X-Frame-Options is an older way to say whether other sites may embed the page.",
    links: [
      { href: "/tools/security-headers/", label: "Security header explainer" },
      { href: "/tools/http-check/", label: "HTTP status and headers" },
    ],
    sections: [
      {
        h: "How to get the headers",
        ol: [
          "Open the HTTP check and paste your site address. The lookup section lists the headers a public service received.",
          "Or open your browser's network panel, reload the page, and copy the response headers.",
          "Paste them into the security-header explainer, one header per line, as Name: value.",
        ],
      },
      {
        h: "What to read first",
        ul: [
          "strict-transport-security: present means the browser is told to keep using HTTPS for a while. Read the max-age value. A missing header is not a grade.",
          "content-security-policy: present means the page listed allowed sources. A present header can still be loose. This site does not score the policy.",
          "x-frame-options: DENY or SAMEORIGIN is the older framing control. A content security policy frame-ancestors rule is the newer way.",
          "x-content-type-options: nosniff tells the browser not to guess the file type.",
        ],
      },
      {
        h: "A three-line example",
        p: [
          "Paste strict-transport-security: max-age=31536000, x-content-type-options: nosniff, and server: example. The explainer marks the first two as present and lists server under other lines, because server is not one of the security headers in the guide. Every other name in the guide is listed as not in the paste.",
        ],
      },
    ],
    tableTitle: "Tools for this job",
    checkSlugs: ["security-headers", "http-check", "tls-certificate"],
    related: ["when-a-site-is-down", "http-502-503-504", "point-a-domain"],
  },
  {
    slug: "choose-uptime-monitoring",
    title: "How to choose an uptime monitor | StatusHelm",
    h1: "How to choose an uptime monitoring service",
    description: "A plain way to choose a hosted or self-hosted uptime monitor from the free-plan facts in this directory.",
    lede: "Start with the job: a hosted check that emails you, a status page visitors can read, or software you run yourself. Then read the free-plan row. A larger monitor count is not a quality score.",
    links: [
      { href: "/collections/free-hosted-uptime/", label: "Free hosted uptime" },
      { href: "/roundups/best-free-uptime-monitoring/", label: "Best free uptime monitoring" },
    ],
    sections: [
      {
        h: "Match the free plan to the job",
        ul: [
          "If you want the most free hosted monitors in this directory, UptimeRobot's pricing page lists 50 monitors at a 5-minute interval.",
          "If you want a 1-minute free interval, HetrixTools lists 15 uptime monitors checked every minute.",
          "If you want a free SSL monitor named on the plan, StatusCake lists one SSL monitor. HetrixTools' pricing page also lists SSL authenticity and expiry monitoring on Free.",
          "If you will run the monitor yourself, Uptime Kuma is self-hosted software. You supply the server.",
        ],
      },
      {
        h: "Questions that decide it",
        ol: [
          "Do you need a status page on the free plan? UptimeRobot, Better Stack, Cronitor, Instatus, and Atlassian Statuspage name one on a free plan. Read the row.",
          "Do you need cron or heartbeat checks? Healthchecks.io, Cronitor, and Better Stack describe those on a free plan.",
          "Is a trial enough? Oh Dear shows a 10-day trial and did not show a permanent free plan.",
          "After you pick one, add the monitor the same day the site goes live. Then use the HTTP check here when an alert arrives.",
        ],
      },
    ],
    tableTitle: "Hosted monitors with a free plan on their own page",
    collectionSlug: "free-hosted-uptime",
    related: ["set-up-free-uptime-monitoring", "watch-a-cron-job", "make-a-status-page", "when-a-site-is-down"],
  },
  {
    slug: "watch-a-cron-job",
    title: "How to get alerted when a cron job stops | StatusHelm",
    h1: "How to get alerted when a scheduled cron job stops running",
    description: "A cron job that never runs does not fail a website check. Use a heartbeat: the job pings a URL when it finishes, and you are alerted when the ping does not arrive.",
    lede: "A website monitor cannot see a backup script that never answers the web. A heartbeat check waits for the job to ping a unique URL. If the ping is late, you get the alert.",
    links: [
      { href: "/collections/cron-and-heartbeats/", label: "Cron and heartbeat tools" },
      { href: "/compare/healthchecks-vs-cronitor/", label: "Healthchecks.io vs Cronitor" },
    ],
    sections: [
      {
        h: "The shape of a heartbeat",
        ol: [
          "Create a check in a tool that listens for pings. Healthchecks.io's homepage says 20 cron jobs are free, with no credit card.",
          "Copy the ping URL it gives you.",
          "Add a request to that URL at the end of the job, after the work succeeded.",
          "Set the period to how often the job should run, and a grace time a little longer than the job usually takes.",
          "Stop the job once on purpose, if you can do that safely, and confirm the alert. Then turn the job back on.",
        ],
      },
      {
        h: "What the directory rows say",
        ul: [
          "Healthchecks.io is built for this job and can also be run yourself.",
          "Cronitor's free Hacker plan lists 5 monitors, and the page says every plan includes cron and heartbeat checks.",
          "Better Stack's free plan lists 10 monitors and heartbeats.",
        ],
      },
      {
        h: "What a heartbeat does not do",
        p: [
          "It does not prove the backup file is restorable. It only proves the job reached the ping. Keep a separate restore test. A website uptime check is still useful for the public site.",
        ],
      },
    ],
    tableTitle: "Tools whose free plans describe cron or heartbeats",
    collectionSlug: "cron-and-heartbeats",
    related: ["choose-uptime-monitoring", "set-up-free-uptime-monitoring", "when-a-site-is-down"],
  },
];

export function guideServices(guide: Guide): Service[] {
  if (guide.collectionSlug) {
    const collection = collections.find((item) => item.slug === guide.collectionSlug);
    if (!collection) throw new Error(`Guide ${guide.slug} names an unknown collection`);
    return collectionServices(collection);
  }
  if (guide.category) return servicesInCategory(guide.category);
  return (guide.serviceIds ?? []).map((id) => requireService(id));
}

const guideSlugs = new Set(guides.map((guide) => guide.slug));
for (const guide of guides) {
  for (const related of guide.related) {
    if (!guideSlugs.has(related)) throw new Error(`Guide ${guide.slug} links to unknown guide ${related}`);
  }
  const blob = JSON.stringify(guide);
  if (blob.includes("$")) throw new Error(`Guide ${guide.slug} contains a dollar sign`);
  for (const slug of [...(guide.checkSlugs ?? []), ...(guide.alsoCheckSlugs ?? [])]) {
    if (!checkBySlug.get(slug)) throw new Error(`Guide ${guide.slug} names an unknown check ${slug}`);
  }
  if (!guide.checkSlugs?.length && guideServices(guide).length === 0) {
    throw new Error(`Guide ${guide.slug} has no services`);
  }
}
