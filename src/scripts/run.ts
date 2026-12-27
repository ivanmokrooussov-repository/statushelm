import { DNS_STATUS, dohQuery, resolverLabel, txtValue, type ResolverId } from "../lib/doh.ts";
import { escapeHtml } from "../lib/format.ts";
import { reviewHeaders } from "../lib/headers.ts";
import { parsePublicHost, parsePublicUrl } from "../lib/hosts.ts";
import { parseHeaderDump } from "../lib/httpdump.ts";
import { fetchPublic } from "../lib/net.ts";
import { incidentMarkdown } from "../lib/postmortem.ts";
import { fetchRdap, viewRdap } from "../lib/rdap.ts";
import { decidePath, parseRobots, summarizeSitemap } from "../lib/robots.ts";
import { availabilityPercent, downtimeMinutes, formatDuration, formatMinutes, formatPercent, periodById } from "../lib/sla.ts";
import { statusByCode } from "../lib/statuscodes.ts";

const COMMON_TYPES = ["A", "AAAA", "CNAME", "NS", "MX", "TXT", "CAA"];

function field(form: HTMLFormElement, name: string): string {
  const element = form.elements.namedItem(name);
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) {
    return element.value;
  }
  return "";
}

function rows(pairs: [string, string][]): string {
  return `<table class="facts-table"><tbody>${pairs
    .map(([label, value]) => `<tr><th scope="row">${escapeHtml(label)}</th><td>${value}</td></tr>`)
    .join("")}</tbody></table>`;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export async function runTool(slug: string, form: HTMLFormElement, action = ""): Promise<string> {
  switch (slug) {
    case "dns-lookup":
      return lookupDns(form);
    case "tls-certificate":
      return lookupCert(form);
    case "http-check":
      return lookupHttp(form);
    case "security-headers":
      return explain(form);
    case "robots-sitemap":
      return form.dataset.kind === "sitemap" ? checkSitemap(form) : checkRobots(form, action);
    case "domain-registration":
      return lookupRdap(form);
    case "sla-calculator":
      return calculateSla(form);
    case "postmortem":
      return buildNote(form);
    default:
      throw new Error("This check has no runner.");
  }
}

export { messageOf };

async function lookupDns(form: HTMLFormElement): Promise<string> {
  const host = parsePublicHost(field(form, "host"));
  const type = field(form, "type") || "A";
  const choice = field(form, "resolver");
  const resolvers: ResolverId[] = choice === "both" ? ["cloudflare", "google"] : [choice === "google" ? "google" : "cloudflare"];
  const types = type === "common" ? COMMON_TYPES : [type];
  const blocks = await Promise.all(resolvers.map(async (resolver) => {
    const parts = await Promise.all(types.map(async (recordType) => renderDoh(resolver, host, recordType, await dohQuery(resolver, host, recordType))));
    return parts.join("");
  }));
  const note = type === "common"
    ? "<p class=\"small\">Common records are A, AAAA, CNAME, NS, MX, TXT, and CAA. An empty section means this resolver returned no records of that type.</p>"
    : "";
  return `${note}${blocks.join("")}<p class="share-row"><button type="button" class="btn ghost" data-copy-link>Copy a link to this check</button></p>`;
}

function renderDoh(resolver: ResolverId, host: string, type: string, data: { Status: number; AD?: boolean; Comment?: string; Answer?: { name: string; TTL: number; data: string }[] }): string {
  const status = DNS_STATUS[data.Status] ?? `code ${data.Status}`;
  const answers = data.Answer ?? [];
  const table = answers.length === 0
    ? "<p>No answer records.</p>"
    : `<table class="facts-table"><thead><tr><th>Name</th><th>TTL (seconds)</th><th>Data</th></tr></thead><tbody>${answers
      .map((record) => `<tr><td>${escapeHtml(record.name)}</td><td>${escapeHtml(String(record.TTL))}</td><td class="mono">${escapeHtml(txtValue(record.data))}</td></tr>`)
      .join("")}</tbody></table>`;
  const nx = data.Status === 3
    ? "<p>NXDOMAIN means this resolver says the name is not in DNS. That is not the same as a website returning an error. Check the spelling, then the registration lookup if the name should exist.</p>"
    : "";
  return `<article class="result-card"><h3>${escapeHtml(resolverLabel(resolver))} · ${escapeHtml(type)}</h3>
    <p>Query <code>${escapeHtml(host)}</code>. Status <strong>${escapeHtml(status)}</strong>. Authenticated data (AD): <strong>${data.AD ? "yes" : "no"}</strong>.</p>
    ${nx}
    ${data.Comment ? `<p class="small">${escapeHtml(data.Comment)}</p>` : ""}
    ${table}</article>`;
}

function certCovers(host: string, names: string[]): boolean {
  const needle = host.toLowerCase();
  return names.some((name) => {
    const value = name.toLowerCase();
    if (value === needle) return true;
    if (value.startsWith("*.")) {
      const rest = needle.split(".").slice(1).join(".");
      return rest === value.slice(2);
    }
    return false;
  });
}

interface CertResponse {
  status?: string;
  message?: string;
  certificate?: {
    issued_to?: string;
    issued_by?: string;
    valid_from?: string;
    valid_to?: string;
    alternate_names?: string[];
    serial_number?: string;
    fingerprint?: string;
    protocol?: string;
  };
}

async function lookupCert(form: HTMLFormElement): Promise<string> {
  const host = parsePublicHost(field(form, "host"));
  const response = await fetchPublic(`https://networkcalc.com/api/security/certificate/${encodeURIComponent(host)}`, {
    headers: { accept: "application/json" },
  });
  const data = await response.json() as CertResponse;
  if (!response.ok || data.status !== "OK" || !data.certificate) {
    throw new Error(data.message || `networkcalc did not return a certificate (HTTP ${response.status}).`);
  }
  const cert = data.certificate;
  const from = cert.valid_from ? new Date(cert.valid_from) : null;
  const to = cert.valid_to ? new Date(cert.valid_to) : null;
  let life = "The response did not include an end date.";
  if (to && !Number.isNaN(to.getTime())) {
    const days = Math.floor((to.getTime() - Date.now()) / 86_400_000);
    life = days >= 0
      ? `${days.toLocaleString("en-US")} days until the not-after date, by this device's clock.`
      : `The not-after date is ${Math.abs(days).toLocaleString("en-US")} days in the past, by this device's clock.`;
  }
  const listed = cert.alternate_names ?? [];
  const names = listed.map((name) => `<li><code>${escapeHtml(name)}</code></li>`).join("");
  const covers = listed.length === 0
    ? "The response did not include a names list, so this page cannot say whether the name you typed is on the certificate."
    : certCovers(host, listed)
      ? `The name ${host} is on this certificate, or is covered by a wildcard on it.`
      : `The name ${host} is not in the names list. A browser can warn even when the not-after date is still in the future.`;
  return `${rows([
    ["Domain asked", escapeHtml(host)],
    ["Issued to", escapeHtml(cert.issued_to || "not provided")],
    ["Issued by", escapeHtml(cert.issued_by || "not provided")],
    ["Not before", escapeHtml(from && !Number.isNaN(from.getTime()) ? from.toISOString() : "not provided")],
    ["Not after", escapeHtml(to && !Number.isNaN(to.getTime()) ? to.toISOString() : "not provided")],
    ["Serial", `<span class="mono">${escapeHtml(cert.serial_number || "not provided")}</span>`],
    ["Fingerprint", `<span class="mono">${escapeHtml(cert.fingerprint || "not provided")}</span>`],
    ["Protocol", escapeHtml(cert.protocol || "not provided")],
  ])}<p>${escapeHtml(life)}</p><p>${escapeHtml(covers)}</p><h3>Names on the certificate</h3>${names ? `<ul>${names}</ul>` : "<p>No names were in the response.</p>"}<p class="small">These fields are what networkcalc.com reported from port 443. This page did not open its own TLS connection, and this is not a certificate-transparency search.</p>
  <p class="share-row"><button type="button" class="btn ghost" data-copy-link>Copy a link to this check</button></p>`;
}

async function lookupHttp(form: HTMLFormElement): Promise<string> {
  const url = parsePublicUrl(field(form, "url"));
  const [lookup, browser] = await Promise.allSettled([remoteHeaders(url), browserReach(url)]);
  const block = (result: PromiseSettledResult<string>) =>
    result.status === "fulfilled" ? result.value : `<p class="err">${escapeHtml(messageOf(result.reason))}</p>`;
  return block(lookup) + block(browser);
}

async function remoteHeaders(url: URL): Promise<string> {
  const started = performance.now();
  const response = await fetchPublic(`https://api.hackertarget.com/httpheaders/?q=${encodeURIComponent(url.toString())}`);
  const elapsed = Math.round(performance.now() - started);
  if (!response.ok) throw new Error(`The header service returned HTTP ${response.status}.`);
  const parsed = parseHeaderDump(await response.text());
  if (parsed.error) throw new Error(parsed.error);
  const hops = parsed.hops.map((hop, index) => {
    const location = hop.headers.find((header) => header.name.toLowerCase() === "location");
    const code = statusByCode.get(hop.code ?? -1);
    const headerRows = hop.headers.map((header) => `<tr><th scope="row">${escapeHtml(header.name)}</th><td class="mono">${escapeHtml(header.value)}</td></tr>`).join("");
    return `<article class="result-card"><h3>Response ${index + 1}: ${escapeHtml(hop.statusLine)}</h3>
      ${code ? `<p>${escapeHtml(code.plain)}</p>` : ""}
      ${location ? `<p>Location: <code>${escapeHtml(location.value)}</code></p>` : ""}
      <table class="facts-table"><tbody>${headerRows}</tbody></table></article>`;
  }).join("");
  const last = parsed.hops.at(-1);
  let headerNote = "";
  if (last?.headers.length) {
    try {
      const review = reviewHeaders(last.headers.map((header) => `${header.name}: ${header.value}`).join("\n"));
      const present = review.found.map((row) => row.guide.name).join(", ") || "none of the common security headers";
      headerNote = `<article class="result-card"><h3>Security headers on the last response</h3><p>Present: ${escapeHtml(present)}. Missing from that paste: ${escapeHtml(review.missing.map((guide) => guide.name).join(", ") || "none")}.</p><p class="small">This is a reading aid, not a grade. Open the <a href="/tools/security-headers/">security-header explainer</a> to paste the same lines and read each note. A guide to HSTS, CSP, and X-Frame-Options is at <a href="/guides/read-security-headers/">how to read security headers</a>.</p></article>`;
    } catch {
      headerNote = "";
    }
  }
  return `<h3>From the public lookup</h3><p class="small">api.hackertarget.com requested the address and returned this text. Asking it took about ${elapsed.toLocaleString("en-US")} ms. That number is the lookup, not the site's own response time. ${parsed.hops.length === 1 ? "One response was included." : `${parsed.hops.length} responses were included.`}</p>${hops}${headerNote}
  <p class="share-row"><button type="button" class="btn ghost" data-copy-link>Copy a link to this check</button></p>`;
}

async function browserReach(url: URL): Promise<string> {
  const started = performance.now();
  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      mode: "cors",
      redirect: "follow",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      credentials: "omit",
      signal: AbortSignal.timeout(15000),
    });
    const elapsed = Math.round(performance.now() - started);
    const code = statusByCode.get(response.status);
    return `<h3>From this browser</h3><p>The browser was allowed to read the response: <strong>HTTP ${response.status}</strong>${code ? ` — ${escapeHtml(code.plain)}` : ""}. It took about ${elapsed.toLocaleString("en-US")} ms on this connection. Final address: <code>${escapeHtml(response.url)}</code>.</p>`;
  } catch {
    const second = performance.now();
    try {
      await fetch(url.toString(), {
        mode: "no-cors",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        credentials: "omit",
        signal: AbortSignal.timeout(15000),
      });
      const elapsed = Math.round(performance.now() - second);
      return `<h3>From this browser</h3><p>The browser got a response in about ${elapsed.toLocaleString("en-US")} ms, but the site did not let this page read the status code. Browsers hide that on purpose (CORS). It is not proof that the site is up or down. Use the lookup section above for the status line.</p>`;
    } catch (error) {
      return `<h3>From this browser</h3><p>The browser could not open the address. ${escapeHtml(messageOf(error))} An http address on this https page, a name that does not resolve, or a refused connection all look like this.</p>`;
    }
  }
}

function explain(form: HTMLFormElement): string {
  const review = reviewHeaders(field(form, "headers"));
  const found = review.found.map((row) => `<article class="result-card"><h3><code>${escapeHtml(row.guide.name)}</code> is present</h3><p>${escapeHtml(row.guide.plain)}</p><p class="mono">${escapeHtml(row.value || "(empty value)")}</p></article>`).join("");
  const missing = review.missing.map((guide) => `<li><code>${escapeHtml(guide.name)}</code> — ${escapeHtml(guide.plain)}</li>`).join("");
  const other = review.other.map((line) => `<li><code>${escapeHtml(line.name)}</code>: <span class="mono">${escapeHtml(line.value)}</span></li>`).join("");
  return `${found || "<p>None of the common security headers were in the paste.</p>"}
    <h3>Not in what you pasted</h3><ul>${missing}</ul>
    ${other ? `<h3>Other lines in the paste</h3><ul>${other}</ul>` : ""}
    <p class="small">This is a reading aid. It is not a security grade, and a header can be present and still be set to a weak value.</p>`;
}

async function checkRobots(form: HTMLFormElement, action: string): Promise<string> {
  let fetched = "";
  if (action === "fetch") {
    const url = parsePublicUrl(field(form, "url"));
    const robotsUrl = new URL("/robots.txt", url);
    try {
      const response = await fetch(robotsUrl.toString(), {
        mode: "cors",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        credentials: "omit",
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      fetched = await response.text();
    } catch (error) {
      fetched = "";
      const pasted = field(form, "robots").trim();
      const fail = `<p class="err">The browser could not read ${escapeHtml(robotsUrl.toString())}. ${escapeHtml(messageOf(error))} Most sites do not allow another website to read this file. Open it in a tab and paste it.</p>`;
      if (!pasted) return fail;
      return fail + renderRobots(pasted, field(form, "path"), field(form, "agent"));
    }
  }
  const text = fetched || field(form, "robots");
  if (!text.trim()) throw new Error("Paste a robots.txt file, or try a fetch.");
  const banner = fetched ? `<p class="small">Fetched ${escapeHtml(new URL("/robots.txt", parsePublicUrl(field(form, "url"))).toString())} because that site allowed this page to read it.</p>` : "";
  return banner + renderRobots(text, field(form, "path"), field(form, "agent"));
}

function renderRobots(text: string, path: string, agent: string): string {
  const file = parseRobots(text);
  if (file.groups.length === 0 && file.sitemaps.length === 0) throw new Error("No user-agent groups or sitemap lines were found.");
  const groups = file.groups.map((group) => `<article class="result-card"><h3>${escapeHtml(group.agents.join(", ") || "(no agent)")}</h3>
    <p>Allow: ${group.allow.length ? group.allow.map((rule) => `<code>${escapeHtml(rule || '""')}</code>`).join(", ") : "none"}</p>
    <p>Disallow: ${group.disallow.length ? group.disallow.map((rule) => `<code>${escapeHtml(rule || '""')}</code>`).join(", ") : "none"}</p></article>`).join("");
  const sitemaps = file.sitemaps.length
    ? `<ul>${file.sitemaps.map((url) => `<li><code>${escapeHtml(url)}</code></li>`).join("")}</ul>`
    : "<p>No sitemap line was in the file.</p>";
  let decision = "";
  if (path.trim()) {
    const result = decidePath(file, path.trim(), agent.trim() || "*");
    const verb = result.allowed ? "allowed" : "disallowed";
    const why = result.kind === "default"
      ? "No matching rule was found, so this simplified check treats the path as allowed."
      : `Matched <code>${escapeHtml(result.matched)}</code> (${result.kind}).`;
    decision = `<h3>Path check</h3><p><code>${escapeHtml(path.trim())}</code> is <strong>${verb}</strong> for ${escapeHtml(result.agent)}. ${why}</p>`;
  }
  return `${decision}<h3>Groups</h3>${groups || "<p>No groups.</p>"}<h3>Sitemaps named in the file</h3>${sitemaps}<p class="small">A disallow is a request to crawlers. It does not hide the page from someone who has the address.</p>`;
}

function checkSitemap(form: HTMLFormElement): string {
  const summary = summarizeSitemap(field(form, "sitemap"));
  const kind = summary.kind === "index" ? "a sitemap index" : summary.kind === "urlset" ? "a url set" : "XML that contains addresses";
  const shown = summary.locs.slice(0, 40);
  const more = summary.locs.length - shown.length;
  return `<p>This looks like ${kind}. <strong>${summary.locs.length.toLocaleString("en-US")}</strong> address${summary.locs.length === 1 ? "" : "es"} in <code>loc</code> tags.</p>
    <ul>${shown.map((url) => `<li><code>${escapeHtml(url)}</code></li>`).join("")}</ul>
    ${more > 0 ? `<p class="small">${more.toLocaleString("en-US")} more not shown.</p>` : ""}`;
}

async function lookupRdap(form: HTMLFormElement): Promise<string> {
  const host = parsePublicHost(field(form, "host")).replace(/^www\./, "");
  const { url, data } = await fetchRdap(host);
  const view = viewRdap(data);
  const events = view.events.map((event) => `<li><strong>${escapeHtml(event.action || "event")}</strong> ${escapeHtml(event.date)}</li>`).join("");
  const servers = view.nameservers.map((name) => `<li><code>${escapeHtml(name)}</code></li>`).join("");
  return `${rows([
    ["Name", escapeHtml(view.name || host)],
    ["Unicode name", escapeHtml(view.unicodeName || "not provided")],
    ["Handle", escapeHtml(view.handle || "not provided")],
    ["RDAP address", `<a href="${escapeHtml(url)}" rel="noopener" target="_blank">${escapeHtml(url)}</a>`],
  ])}
  <h3>Status</h3>${view.statuses.length ? `<ul>${view.statuses.map((status) => `<li>${escapeHtml(status)}</li>`).join("")}</ul>` : "<p>No status values were in the response.</p>"}
  <h3>Events</h3>${events ? `<ul>${events}</ul>` : "<p>No events were in the response.</p>"}
  <h3>Name servers</h3>${servers ? `<ul>${servers}</ul>` : "<p>No name servers were in the response.</p>"}
  <p class="small">This is the registry record the RDAP server returned. Contact details are often withheld. Confirm a date on the registry's own site before you renew or transfer.</p>
  <p class="share-row"><button type="button" class="btn ghost" data-copy-link>Copy a link to this check</button></p>`;
}

function calculateSla(form: HTMLFormElement): string {
  const period = periodById(field(form, "period"));
  if (!period) throw new Error("Pick a time period.");
  const mode = field(form, "mode");
  if (mode === "minutes") {
    const down = Number(field(form, "amount"));
    const percent = availabilityPercent(down, period.minutes);
    return `<p>In a <strong>${escapeHtml(period.label)}</strong>, ${escapeHtml(formatMinutes(down))} of downtime is <strong>${escapeHtml(formatPercent(percent))}</strong> availability.</p>
      <p class="small">${escapeHtml(formatDuration(down))} down, out of ${escapeHtml(formatDuration(period.minutes))}.</p>
      <p class="share-row"><button type="button" class="btn ghost" data-copy-link>Copy a link to this calculation</button></p>`;
  }
  const percent = Number(field(form, "amount"));
  const down = downtimeMinutes(percent, period.minutes);
    return `<p><strong>${escapeHtml(formatPercent(percent))}</strong> availability over a <strong>${escapeHtml(period.label)}</strong> allows <strong>${escapeHtml(formatDuration(down))}</strong> of downtime.</p>
      <p class="small">That is ${escapeHtml(formatMinutes(down))} out of ${escapeHtml(formatDuration(period.minutes))}.</p>
      <p class="share-row"><button type="button" class="btn ghost" data-copy-link>Copy a link to this calculation</button></p>`;
}

function buildNote(form: HTMLFormElement): string {
  const note = incidentMarkdown({
    service: field(form, "service"),
    date: field(form, "date"),
    start: field(form, "start"),
    end: field(form, "end"),
    impact: field(form, "impact"),
    seen: field(form, "seen"),
    found: field(form, "found"),
    did: field(form, "did"),
    change: field(form, "change"),
    owner: field(form, "owner"),
  });
  return `<p><button type="button" class="btn" data-copy>Copy note</button></p><pre class="record" data-note>${escapeHtml(note)}</pre><p class="small">Edit it before you publish. The public version should be shorter, and it should not name a person as the cause.</p>`;
}
