import { fetchPublic, readJson } from "./net.ts";

interface Bootstrap {
  services: [string[], string[]][];
}

let bootstrapPromise: Promise<Bootstrap> | null = null;

export async function rdapBaseFor(domain: string): Promise<string> {
  if (!bootstrapPromise) {
    bootstrapPromise = fetchPublic("https://data.iana.org/rdap/dns.json", { headers: { accept: "application/json" } })
      .then((response) => readJson<Bootstrap>(response))
      .catch((error: unknown) => {
        bootstrapPromise = null;
        throw error;
      });
  }
  const bootstrap = await bootstrapPromise;
  const labels = domain.toLowerCase().split(".");
  let match = "";
  let base = "";
  for (const [tlds, urls] of bootstrap.services) {
    for (const tld of tlds) {
      const suffix = tld.toLowerCase();
      const tail = labels.slice(-suffix.split(".").length).join(".");
      if (tail === suffix && suffix.length > match.length && urls[0]) {
        match = suffix;
        base = urls[0];
      }
    }
  }
  if (!base) throw new Error("IANA's public RDAP list has no server for that domain ending.");
  return base.endsWith("/") ? base : `${base}/`;
}

export async function fetchRdap(domain: string): Promise<{ url: string; data: Record<string, unknown> }> {
  const base = await rdapBaseFor(domain);
  const url = `${base}domain/${encodeURIComponent(domain)}`;
  const response = await fetchPublic(url, { headers: { accept: "application/rdap+json, application/json" } });
  if (response.status === 404) throw new Error("The registry has no RDAP record for that domain (HTTP 404).");
  if (!response.ok) throw new Error(`The registry RDAP server returned HTTP ${response.status}. If this was a browser block, the registry did not allow this page to read the answer.`);
  const data = await readJson<Record<string, unknown>>(response);
  return { url, data };
}

export interface RdapView {
  name: string;
  unicodeName: string;
  handle: string;
  statuses: string[];
  events: { action: string; date: string }[];
  nameservers: string[];
}

export function viewRdap(data: Record<string, unknown>): RdapView {
  const events = Array.isArray(data.events) ? data.events : [];
  const nameservers = Array.isArray(data.nameservers) ? data.nameservers : [];
  return {
    name: typeof data.ldhName === "string" ? data.ldhName : "",
    unicodeName: typeof data.unicodeName === "string" ? data.unicodeName : "",
    handle: typeof data.handle === "string" ? data.handle : "",
    statuses: Array.isArray(data.status) ? data.status.filter((item) => typeof item === "string") : [],
    events: events.flatMap((event) => {
      if (!event || typeof event !== "object") return [];
      const row = event as Record<string, unknown>;
      const action = typeof row.eventAction === "string" ? row.eventAction : "";
      const date = typeof row.eventDate === "string" ? row.eventDate : "";
      return action || date ? [{ action, date }] : [];
    }),
    nameservers: nameservers.flatMap((ns) => {
      if (!ns || typeof ns !== "object") return [];
      const name = (ns as Record<string, unknown>).ldhName;
      return typeof name === "string" && name ? [name] : [];
    }),
  };
}
