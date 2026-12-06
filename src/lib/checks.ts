export interface Check {
  slug: string;
  name: string;
  summary: string;
  /** Null when nothing leaves the browser. */
  sends: string | null;
  steps: string[];
  paragraphs: string[];
}

export const checks: Check[] = [
  {
    slug: "dns-lookup",
    name: "DNS lookup",
    summary: "See the address and other DNS records a public resolver returns for a domain.",
    sends: "The domain name and the record type are sent to Cloudflare's or Google's public DNS-over-HTTPS service. StatusHelm does not see that request.",
    steps: [
      "Type a domain, such as example.com. A full page address is fine; the path is ignored.",
      "Pick a record type, or Common records to ask for the usual website records in one go.",
      "Pick Cloudflare, Google, or both. They are two public resolvers, not a map of the world.",
    ],
    paragraphs: [
      "DNS is the phone book of the web. An A record is an IPv4 address. AAAA is IPv6. NS is who answers for the domain. MX is mail. TXT is a text note, often used for checks other companies ask you to add. CAA says which companies may issue a certificate.",
      "A result is what that resolver had at that moment. It can differ from what your internet provider still has cached. An empty answer is not the same as 'the site is down'.",
    ],
  },
  {
    slug: "tls-certificate",
    name: "Certificate check",
    summary: "Read the TLS certificate a public lookup service sees on port 443.",
    sends: "The domain name is sent to networkcalc.com, which opens a TLS connection and returns the certificate fields. StatusHelm does not see that request. This is not a search of certificate-transparency logs.",
    steps: [
      "Type the domain visitors type, without a path.",
      "Read the not-after date. That is when this certificate stops being valid, by your device's clock.",
      "Check the names list. Your site name should be on it.",
    ],
    paragraphs: [
      "A certificate is how the browser knows it is talking to the site it asked for, over an encrypted connection. An old not-after date is a common reason a site suddenly shows a warning.",
      "crt.sh, the public certificate-transparency search, did not answer this page: its JSON address returned an error and did not allow the browser to read it. This check uses the certificate networkcalc reports from port 443 instead. It is one live certificate, not a history of every certificate ever issued.",
    ],
  },
  {
    slug: "http-check",
    name: "HTTP status and headers",
    summary: "See the status line and headers a public lookup returns, and whether your own browser can open the address.",
    sends: "The address is sent to api.hackertarget.com, which requests it and returns the status line and headers. Your browser also requests the address directly. The site you check can see your IP address from that direct request. StatusHelm has no server in the middle.",
    steps: [
      "Paste a full address, including https://.",
      "Read the lookup section for the status code and redirect hops that service returned.",
      "Read the browser section separately. If the site does not allow other websites to read its response, the status code stays hidden. That limit is stated, not guessed.",
    ],
    paragraphs: [
      "A status code is a short number. 200 means the request worked. 301 or 302 means the address moved. 404 means there is no page there. 500 and 503 mean the server failed or is unavailable.",
      "The time in the browser section is how long your browser waited on your connection. It is not a worldwide speed test, and it is not the time the lookup service measured.",
    ],
  },
  {
    slug: "security-headers",
    name: "Security header explainer",
    summary: "Paste response headers and read, in plain language, which common security headers are there.",
    sends: null,
    steps: [
      "Copy the response headers from your browser's network panel, or from the HTTP check on this site.",
      "Paste them here, one header per line, in the form Name: value.",
      "Read the notes. A missing header is not a grade, and a present header is not a promise that the site is safe.",
    ],
    paragraphs: [
      "Headers are labels on a response. A few of them tell the browser how careful to be: stay on HTTPS, do not guess file types, do not let other sites frame the page.",
      "Nothing you paste is uploaded. Closing the tab drops it.",
    ],
  },
  {
    slug: "robots-sitemap",
    name: "Robots.txt and sitemap checker",
    summary: "Paste a robots.txt or a sitemap and see what it allows, and which addresses it lists.",
    sends: "Nothing, unless you press Try to fetch. That button asks your browser to open the address directly. Most sites do not let another website read the file, and this page will say so instead of inventing the contents. No proxy is used.",
    steps: [
      "Open https://your-domain/robots.txt in a tab, copy the text, and paste it here.",
      "Type a path such as /blog and a bot name if you want a yes or no for that path.",
      "If the file lists a sitemap, open that address, copy the XML, and paste it in the sitemap box.",
    ],
    paragraphs: [
      "robots.txt is a polite request to crawlers. A disallow does not hide a page from someone who has the address, and not every crawler obeys the file.",
      "The path check uses a simplified reading of the original robots rules: the longest matching rule wins, * is a wildcard, and a final $ means the end of the path. An equally long Allow beats Disallow. It is not a copy of any one search engine's private extras.",
    ],
  },
  {
    slug: "domain-registration",
    name: "Domain registration lookup",
    summary: "Ask the domain registry's RDAP service who the name is registered with, and which dates it published.",
    sends: "The domain is sent to data.iana.org to find the registry's RDAP server, then to that registry. StatusHelm does not see the request. Some registries block browsers; the page shows the error instead of a made-up record.",
    steps: [
      "Type the registered domain, such as example.com, not a page path.",
      "Read the status and the event dates the registry returned.",
      "Name servers are who answers DNS for the domain. They are not the website host by themselves.",
    ],
    paragraphs: [
      "RDAP is the current way to look up a public registration record. It replaces the older WHOIS text for many endings. What you see is what the registry chose to publish. Contact details are often hidden.",
      "An expiration date in the past is a reason a site can vanish even when the server is fine. Confirm the date on the registry's own page before you act on it.",
    ],
  },
  {
    slug: "sla-calculator",
    name: "Uptime and downtime calculator",
    summary: "Turn a percentage such as 99.9% into hours and minutes, or turn minutes of downtime back into a percentage.",
    sends: null,
    steps: [
      "Type the availability you were promised or that you want, such as 99.9.",
      "Pick the period. A 30-day month and a 31-day month are both listed because months differ.",
      "Or go the other way: type how many minutes the site was down and read the percentage.",
    ],
    paragraphs: [
      "99.9% sounds like almost nothing is wrong. Over a 30-day month it is 43.2 minutes when the site may be down. 99.99% is 4.32 minutes in that same month. The table on the page lists the common targets.",
      "A monitor's 'uptime' is the share of its own checks that passed. That is not the same as a contract, and it is not the same as what every visitor experienced.",
    ],
  },
  {
    slug: "postmortem",
    name: "Incident note generator",
    summary: "Fill in a short form and copy a plain incident note you can edit.",
    sends: null,
    steps: [
      "Write what visitors would understand, not only an internal code name.",
      "If you do not know the cause yet, say that. An honest gap is more useful than a guess.",
      "Copy the note. Put a short version on your status page and keep the long one for the team.",
    ],
    paragraphs: [
      "A useful note answers four questions: who was affected, what they saw, what you found, and what will change. The public version does not need a person's name.",
      "The note is built in this browser. It is a starting point, not a finished report, and it is not legal or compliance advice.",
    ],
  },
  {
    slug: "status-codes",
    name: "HTTP status code guide",
    summary: "Look up the common status codes and read what each one means in ordinary language.",
    sends: null,
    steps: [
      "Type a number, such as 503, or a word, such as timeout.",
      "Read the one-sentence meaning. The full list stays on the page when the box is empty.",
    ],
    paragraphs: [
      "Status codes are grouped by the first digit. 2 means success, 3 means look elsewhere, 4 means the request was refused, 5 means the server failed.",
      "This list is the codes people meet on ordinary websites. It is not every code in the standard.",
    ],
  },
];

export const checkBySlug = new Map(checks.map((check) => [check.slug, check]));
