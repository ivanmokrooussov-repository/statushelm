import { checks } from "./checks.ts";
import { reviewHeaders } from "./headers.ts";
import { incidentMarkdown } from "./postmortem.ts";
import { decidePath, parseRobots } from "./robots.ts";
import { availabilityPercent, downtimeMinutes, formatDuration, formatMinutes, formatPercent, PERIODS } from "./sla.ts";
import { STATUS_CODES, statusByCode } from "./statuscodes.ts";

export interface CheckFaq {
  q: string;
  a: string;
}

export interface CheckCopy {
  /** Two or three sentences shown above the tool and copied into WebApplication. */
  answer: string;
  exampleTitle: string;
  example: string[];
  /** Optional preformatted sample the tool would produce from the inputs in `example`. */
  sample?: string;
  faqs: CheckFaq[];
  related: string[];
}

const month = PERIODS.find((period) => period.id === "month30")!;
const slaDown = downtimeMinutes(99.9, month.minutes);
const slaPercentLine = `${formatPercent(99.9)} availability over a ${month.label} allows ${formatDuration(slaDown)} of downtime.`;
const slaDetailLine = `That is ${formatMinutes(slaDown)} out of ${formatDuration(month.minutes)}.`;
const slaBack = availabilityPercent(43.2, month.minutes);
const slaBackLine = `In a ${month.label}, ${formatMinutes(43.2)} of downtime is ${formatPercent(slaBack)} availability.`;

const headerSample = "strict-transport-security: max-age=31536000\nx-content-type-options: nosniff\nserver: example";
const headerReview = reviewHeaders(headerSample);
const headerPresent = headerReview.found.map((row) => row.guide.name).join(" and ");
const headerOther = headerReview.other.map((line) => line.name).join(", ");

const robotsSample = "User-agent: *\nDisallow: /private\nAllow: /private/ok\nSitemap: https://example.com/sitemap.xml";
const robotsFile = parseRobots(robotsSample);
const robotsSecret = decidePath(robotsFile, "/private/secret", "*");
const robotsOk = decidePath(robotsFile, "/private/ok", "*");

const code503 = statusByCode.get(503)!;
const timeoutHits = STATUS_CODES.filter((row) => `${row.code} ${row.name} ${row.plain}`.toLowerCase().includes("timeout"));

const noteSample = incidentMarkdown({
  service: "Example shop",
  date: "6 December 2026",
  start: "14:10 UTC",
  end: "14:52 UTC",
  impact: "Customers could not sign in.",
  seen: "The sign-in page returned 503.",
  found: "The cause is not known yet.",
  did: "Restarted the app.",
  change: "Add an alert on the sign-in page.",
  owner: "the on-call person",
});

export const checkCopy: Record<string, CheckCopy> = {
  "dns-lookup": {
    answer: "A DNS lookup shows the records a public resolver returns for a domain right now, such as an IPv4 address or the mail servers. That answer can differ from the cache your own internet provider still holds, and an empty result is not the same thing as the site being down. The check runs in your browser and is free; the domain and record type are sent to the Cloudflare or Google DNS-over-HTTPS service you pick, and StatusHelm does not see that request.",
    exampleTitle: "How to read one lookup",
    example: [
      "Type example.com, choose A (IPv4), and choose Cloudflare. The result is a card titled with the resolver and the type. It states the query, a status such as NOERROR, and whether authenticated data (AD) was set.",
      "Under that is a table of name, TTL in seconds, and data, or the sentence No answer records. A TTL is how long that resolver may reuse the answer. This describes the shape of the result, not a stored copy of example.com, because those records change.",
    ],
    faqs: [
      {
        q: "Does no answer records mean the website is down?",
        a: "No. It means that resolver returned no records of the type you asked for. The name can still have other records, and your own provider can still be holding an older answer.",
      },
      {
        q: "What is sent when I press Look up?",
        a: "The domain and the record type go to Cloudflare's or Google's public DNS-over-HTTPS service, whichever you picked, or to both. StatusHelm does not receive that request.",
      },
      {
        q: "What is the TTL column?",
        a: "TTL is a number of seconds. It is how long that resolver may reuse this answer. It is not a measure of whether the site is healthy.",
      },
      {
        q: "How is this different from the registration lookup?",
        a: "DNS is the records a resolver publishes for the name, such as an address or a mail server. The registration lookup reads the registry's RDAP record, including dates the registry chose to publish.",
      },
    ],
    related: ["domain-registration", "http-check", "tls-certificate"],
  },
  "tls-certificate": {
    answer: "The certificate check shows the TLS certificate that networkcalc.com reports from port 443, including the not-after date and the names on the certificate. A not-after date in the past is a common reason a browser warns even when the server is still running. The check is free; the domain is sent to networkcalc.com, StatusHelm does not see that request, and this is not a search of certificate-transparency logs.",
    exampleTitle: "What the table is for",
    example: [
      "Type example.com with no path and press Check certificate. The table lists issued to, issued by, not before, not after, serial, fingerprint, and protocol, using the words not provided when networkcalc.com left a field out.",
      "A line under the table counts the days until the not-after date by your device's clock, or says the date is in the past. The names list is the names on that one certificate. The closing note says the fields are what networkcalc.com reported from port 443, and that this is not a certificate-transparency search.",
    ],
    faqs: [
      {
        q: "Is this a certificate-transparency search?",
        a: "No. crt.sh did not answer this page. The check uses the certificate networkcalc.com reports from port 443. It is one live certificate, not a history of every certificate issued.",
      },
      {
        q: "What should I read first?",
        a: "Read the not-after date. If it is in the past by your device's clock, browsers can warn or refuse the site even though the server is running. Then check that the name you typed is in the names list.",
      },
      {
        q: "What is sent?",
        a: "The domain name is sent to networkcalc.com. StatusHelm does not see that request.",
      },
      {
        q: "Why might my browser still warn if the date is in the future?",
        a: "The name on the certificate can be wrong for the address you opened, for example www versus the bare domain. The names list is where you check that.",
      },
    ],
    related: ["http-check", "dns-lookup", "domain-registration"],
  },
  "http-check": {
    answer: "The HTTP check shows the status line and headers a public lookup returns for an address, and separately whether your browser was allowed to read the response. Read the lookup for the code: 200 means it answered, 301 or 302 means a redirect, 404 means there is no page there, and 502, 503, or 504 means a server in the chain failed or timed out. The check is free; the address is sent to api.hackertarget.com, your browser also requests it directly, and StatusHelm has no server in the middle.",
    exampleTitle: "Two sections, two different answers",
    example: [
      "Paste https://example.com and press Check. The lookup section is headed From the public lookup. It includes each response api.hackertarget.com returned, with the status line and a plain-language sentence when the code is one this site explains.",
      "The browser section is separate and headed From this browser. If the site does not allow this page to read the response, the status code stays hidden and the page says that hidden code is not proof the site is up or down. It does not fill in a guessed code.",
    ],
    faqs: [
      {
        q: "Which section has the status code when the two parts disagree?",
        a: "Use the lookup section for the status line the public service received. The browser section often cannot read another site's code, and this page says so instead of inventing one.",
      },
      {
        q: "What does a hidden browser code mean?",
        a: "It means the site did not allow this page to read the response. That is a browser limit. It is not proof that the site is up or down.",
      },
      {
        q: "What leaves this page?",
        a: "The address is sent to api.hackertarget.com, which requests it and returns the status line and headers. Your browser also requests the address, so that site can see your IP address. StatusHelm has no server in the middle.",
      },
      {
        q: "Is the time on the page a worldwide speed test?",
        a: "No. A time in the browser section is how long your browser waited on your connection. The lookup time is how long the question to api.hackertarget.com took, not the site's own response time.",
      },
    ],
    related: ["status-codes", "security-headers", "tls-certificate"],
  },
  "security-headers": {
    answer: "The security-header explainer reads headers you paste and says, in plain language, which common security headers are present and which are not. A missing header is not a grade, and a header that is present is not a promise that the site is safe. It is free, it runs in your browser, and nothing you type is uploaded.",
    exampleTitle: "A three-line paste",
    example: [
      `Paste the three lines below. The page marks ${headerPresent} as present and repeats the plain-language note for each.`,
      `${headerOther} is listed under other lines, because it is not one of the security headers in the guide. Every other name in the guide is listed as not in the paste. The closing note says this is not a security grade.`,
    ],
    sample: headerSample,
    faqs: [
      {
        q: "Is a missing header a failing grade?",
        a: "No. The page lists common headers and explains them. It does not score the site, and a header can be present with a weak value.",
      },
      {
        q: "Is the paste uploaded?",
        a: "No. It runs in your browser, and nothing you type is uploaded. Closing the tab drops the paste.",
      },
      {
        q: "Where do I copy the headers from?",
        a: "From your browser's network panel, or from the HTTP status and headers check on this site. Paste one header per line, in the form Name: value.",
      },
      {
        q: "What about a header this page does not explain?",
        a: "It is listed under other lines. The page only writes a plain-language note for the common security headers in its guide.",
      },
    ],
    related: ["http-check", "tls-certificate", "status-codes"],
  },
  "robots-sitemap": {
    answer: "The robots.txt checker reads a file you paste, lists the allow and disallow rules, and can say whether one path is allowed for one bot under a simplified reading of the robots rules. A disallow asks crawlers to stay away; it does not hide a page from someone who already has the address. The paste stays in your browser unless you press Try to fetch, which asks your browser to open that site's robots.txt directly and says so when the site blocks the read.",
    exampleTitle: "A file with one exception",
    example: [
      "Paste the file below, set the path to /private/secret, and leave the bot as *. The path check says that path is disallowed, because the longest match is Disallow: /private.",
      "Change the path to /private/ok. The check says that path is allowed, because an equally long Allow beats Disallow. The sitemap line is listed under the sitemaps named in the file.",
    ],
    sample: robotsSample,
    faqs: [
      {
        q: "Does Disallow hide the page?",
        a: "No. robots.txt is a request to crawlers. Someone who has the address can still open the page, and not every crawler obeys the file.",
      },
      {
        q: "Is the pasted file uploaded?",
        a: "Not when you press Check pasted file. That work stays in the browser. Try to fetch is different: your browser then requests /robots.txt on that site directly, and most sites block the read. There is no proxy.",
      },
      {
        q: "Which rule wins?",
        a: "This check uses a simplified reading: the longest matching rule wins, a star is a wildcard, a final dollar sign means the end of the path, and an equally long Allow beats Disallow.",
      },
      {
        q: "What does the sitemap box do?",
        a: "Paste sitemap XML and the page counts loc addresses and shows the first ones. It does not fetch the sitemap for you.",
      },
    ],
    related: ["http-check", "dns-lookup", "status-codes"],
  },
  "domain-registration": {
    answer: "The registration lookup shows the public RDAP record for a domain: the status, the dates the registry published, and the name servers. Contact details are often hidden, and a registry that blocks browsers produces an error on the page instead of a made-up record. The check is free; the domain is sent to data.iana.org and then to the registry server IANA lists, and StatusHelm does not see that request.",
    exampleTitle: "What a record contains",
    example: [
      "Type the registered domain, such as example.com, not a page path. The table shows the name, the handle, and the RDAP address that answered. Status and events are listed under their own headings, and name servers come after that.",
      "If the registry did not publish a date, the events section says no events were in the response. An expiration date in the past is a reason a name can stop resolving even when a server is fine. Confirm any date on the registry's own site before you renew or transfer. This describes the shape of the result, not a stored copy of one registry's record.",
    ],
    faqs: [
      {
        q: "Is this the older WHOIS text?",
        a: "RDAP is the current registration lookup. It replaces the older WHOIS text for many endings. You see what the registry chose to publish.",
      },
      {
        q: "What is sent?",
        a: "The domain goes to data.iana.org so the page can find that ending's RDAP server, then to the registry. StatusHelm does not see the request.",
      },
      {
        q: "Are the name servers the web host?",
        a: "No. Name servers are who answers DNS for the domain. The website can be hosted somewhere else.",
      },
      {
        q: "What if the page shows an error?",
        a: "Some registries block browsers. The page shows that error. It does not fill in a record it did not receive.",
      },
    ],
    related: ["dns-lookup", "tls-certificate", "http-check"],
  },
  "sla-calculator": {
    answer: `The uptime calculator turns a percentage such as 99.9% into the downtime that percentage allows, or turns minutes of downtime back into a percentage. Over a 30-day month, 99.9% allows ${formatDuration(slaDown)} of downtime. It is free, it runs in your browser, and nothing you type is uploaded.`,
    exampleTitle: "99.9% of a 30-day month",
    example: [
      `Enter 99.9 and pick a 30-day month, with the mode left on a percentage. The page reads: ${slaPercentLine} ${slaDetailLine}`,
      `Switch the mode to minutes of downtime and enter 43.2. The page reads: ${slaBackLine}`,
    ],
    faqs: [
      {
        q: "What is 99.9% in a 30-day month?",
        a: `It is ${formatDuration(slaDown)} of downtime, which is ${formatMinutes(slaDown)} out of ${formatDuration(month.minutes)}. The table on the page lists the other common targets for that same month.`,
      },
      {
        q: "Is a monitor's uptime the same as this percentage?",
        a: "No. A monitor's uptime is the share of its own checks that passed. This calculator only does the arithmetic. It is not a contract and not what every visitor experienced.",
      },
      {
        q: "Why are there two month lengths?",
        a: "A 30-day month and a 31-day month are both listed because months differ. A 365-day year and a 366-day year are listed for the same reason.",
      },
      {
        q: "Is the number uploaded?",
        a: "No. It runs in your browser, and nothing you type is uploaded.",
      },
    ],
    related: ["postmortem", "http-check", "status-codes"],
  },
  postmortem: {
    answer: "The incident-note generator turns a short form into a plain note: who was affected, what people saw, what you found, and what will change. Leave the cause blank when you do not know it yet, and the note keeps that gap instead of inventing a cause. It is free, it runs in your browser, and nothing you type is uploaded.",
    exampleTitle: "A sample note, not a real incident",
    example: [
      "Fill the form with a service name, a date, a start and end, who was affected, what people saw, what you found, what you did, what will change, and an owner. The button builds the note below. These words are an example. They are not a report of a real outage.",
      "Blank fields use a spoken gap, such as Not filled in, rather than a guessed cause. Edit the note before you publish it, and keep the public status update shorter than this draft.",
    ],
    sample: noteSample,
    faqs: [
      {
        q: "Is this a finished incident report?",
        a: "No. It is a starting note you can edit. It is not legal or compliance advice.",
      },
      {
        q: "What if I do not know the cause?",
        a: "Say so in the field, or leave it blank. A blank cause becomes: Not filled in. Say so if the cause is still unknown. An honest gap is more useful than a guess.",
      },
      {
        q: "Should the public status page use the whole note?",
        a: "No. Put a short version on the status page and keep the long one for the team. The public version does not need a person's name.",
      },
      {
        q: "Is the note uploaded?",
        a: "No. It is built in this browser, and nothing you type is uploaded. Closing the tab drops it.",
      },
    ],
    related: ["sla-calculator", "status-codes", "http-check"],
  },
  "status-codes": {
    answer: "The status-code guide gives the ordinary meaning of the HTTP codes people meet on websites. The first digit groups them: 2 means success, 3 means look elsewhere, 4 means the request was refused, and 5 means the server failed. It is free, it runs in your browser, and nothing you type is uploaded.",
    exampleTitle: "Search 503, then the word timeout",
    example: [
      `Type 503. One row stays: ${code503.code} ${code503.name}. ${code503.plain} Clear the box and every code on the page is listed again.`,
      `Type timeout. The rows that remain are ${timeoutHits.map((row) => `${row.code} ${row.name}`).join(" and ")}, because the search looks at the code, the name, and the plain-language line.`,
    ],
    faqs: [
      {
        q: "What does 503 mean here?",
        a: `${code503.name}. ${code503.plain}`,
      },
      {
        q: "What does the first digit mean?",
        a: "2 means success, 3 means look elsewhere, 4 means the request was refused, and 5 means the server failed.",
      },
      {
        q: "Is this every code in the standard?",
        a: "No. It is the codes people meet on ordinary websites.",
      },
      {
        q: "Is a search uploaded?",
        a: "No. The filter runs in your browser, and nothing you type is uploaded.",
      },
      {
        q: "Why does timeout match more than one row?",
        a: `The search looks at the code, the name, and the plain-language line. ${timeoutHits.map((row) => `${row.code} ${row.name}`).join(" and ")} each have Timeout in the name.`,
      },
    ],
    related: ["http-check", "security-headers", "sla-calculator"],
  },
};

function sentenceCount(text: string): number {
  return text.split(/(?<=[.!?])\s+/).filter((part) => part.trim().length > 0).length;
}

const slugs = new Set(checks.map((check) => check.slug));
for (const check of checks) {
  const copy = checkCopy[check.slug];
  if (!copy) throw new Error(`Missing answer copy for ${check.slug}`);
  const sentences = sentenceCount(copy.answer);
  if (sentences < 2 || sentences > 3) throw new Error(`${check.slug} answer has ${sentences} sentences`);
  if (copy.faqs.length < 3 || copy.faqs.length > 5) throw new Error(`${check.slug} needs 3 to 5 questions`);
  if (copy.example.length < 2) throw new Error(`${check.slug} example is too short`);
  if (copy.related.length < 2 || copy.related.length > 4) throw new Error(`${check.slug} related tools should be 2 to 4`);
  for (const slug of copy.related) {
    if (slug === check.slug || !slugs.has(slug)) throw new Error(`${check.slug} related slug ${slug} is invalid`);
  }
  const uploaded = /nothing you type is uploaded|nothing you paste is uploaded/i.test(copy.answer);
  if (check.sends === null && !uploaded) throw new Error(`${check.slug} stays in the browser but the answer does not say so`);
  if (check.sends !== null && uploaded) throw new Error(`${check.slug} sends data, so the answer must not say nothing is uploaded`);
  const blob = `${copy.answer} ${copy.example.join(" ")} ${copy.faqs.map((faq) => `${faq.q} ${faq.a}`).join(" ")}`;
  if (blob.includes("$")) throw new Error(`${check.slug} copy contains a dollar sign`);
}

if (robotsSecret.allowed || robotsSecret.kind !== "disallow") {
  throw new Error("The robots worked example says /private/secret is disallowed.");
}
if (!robotsOk.allowed || robotsOk.kind !== "allow") {
  throw new Error("The robots worked example says /private/ok is allowed.");
}
if (headerReview.found.length !== 2 || headerOther !== "server") {
  throw new Error("The security-header example no longer matches the three-line paste.");
}
if (timeoutHits.map((row) => row.code).join(",") !== "408,504") {
  throw new Error("The timeout example no longer matches 408 and 504.");
}
