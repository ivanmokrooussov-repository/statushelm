export interface RobotsGroup {
  agents: string[];
  allow: string[];
  disallow: string[];
}

export interface RobotsFile {
  groups: RobotsGroup[];
  sitemaps: string[];
}

export function parseRobots(text: string): RobotsFile {
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  let current: RobotsGroup | null = null;
  let startedRules = false;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const split = line.indexOf(":");
    if (split === -1) continue;
    const key = line.slice(0, split).trim().toLowerCase();
    const value = line.slice(split + 1).trim();
    if (key === "sitemap") {
      if (value) sitemaps.push(value);
      continue;
    }
    if (key === "user-agent") {
      if (!current || startedRules) {
        current = { agents: [], allow: [], disallow: [] };
        groups.push(current);
        startedRules = false;
      }
      if (value) current.agents.push(value);
      continue;
    }
    if (!current) continue;
    if (key === "allow") {
      current.allow.push(value);
      startedRules = true;
    } else if (key === "disallow") {
      current.disallow.push(value);
      startedRules = true;
    }
  }
  return { groups, sitemaps };
}

export interface PathDecision {
  agent: string;
  allowed: boolean;
  matched: string;
  kind: "allow" | "disallow" | "default";
}

/** Longest matching path wins. An equally long Allow beats Disallow. This is a simplified reading of the original robots rules, including * and a trailing $. */
export function decidePath(file: RobotsFile, path: string, agent: string): PathDecision {
  const group = pickGroup(file, agent);
  const usedAgent = group ? group.agents.join(", ") : "*";
  if (!group) return { agent: usedAgent, allowed: true, matched: "", kind: "default" };
  const target = path.startsWith("/") ? path : `/${path}`;
  let bestLength = -1;
  let bestKind: PathDecision["kind"] = "default";
  let bestRule = "";
  const consider = (rules: string[], kind: "allow" | "disallow") => {
    for (const rule of rules) {
      if (!rule || !ruleMatches(rule, target)) continue;
      const length = rule.replace(/\$$/, "").length;
      if (length > bestLength || (length === bestLength && kind === "allow")) {
        bestLength = length;
        bestKind = kind;
        bestRule = rule;
      }
    }
  };
  consider(group.disallow, "disallow");
  consider(group.allow, "allow");
  if (bestKind === "default") return { agent: usedAgent, allowed: true, matched: "", kind: "default" };
  return { agent: usedAgent, allowed: bestKind === "allow", matched: bestRule, kind: bestKind };
}

function pickGroup(file: RobotsFile, agent: string): RobotsGroup | null {
  const wanted = agent.trim().toLowerCase() || "*";
  let star: RobotsGroup | null = null;
  let specific: RobotsGroup | null = null;
  let specificLength = -1;
  for (const group of file.groups) {
    for (const name of group.agents) {
      const lower = name.toLowerCase();
      if (lower === "*") star = group;
      if (wanted !== "*" && lower !== "*" && wanted.includes(lower) && lower.length > specificLength) {
        specific = group;
        specificLength = lower.length;
      }
    }
  }
  return wanted === "*" ? star : specific ?? star;
}

function ruleMatches(rule: string, path: string): boolean {
  let source = rule;
  let end = false;
  if (source.endsWith("$")) {
    end = true;
    source = source.slice(0, -1);
  }
  const body = source.split("*").map(escapeRegExp).join(".*");
  return new RegExp(`^${body}${end ? "$" : ""}`).test(path);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface SitemapSummary {
  kind: "urlset" | "index" | "unknown";
  locs: string[];
}

export function summarizeSitemap(xml: string): SitemapSummary {
  const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((match) => decodeXml(match[1].trim()));
  const head = xml.slice(0, 400).toLowerCase();
  const kind = head.includes("<sitemapindex") ? "index" : head.includes("<urlset") ? "urlset" : "unknown";
  if (locs.length === 0 && kind === "unknown") throw new Error("No <loc> addresses were found. Paste a sitemap or a sitemap index.");
  return { kind, locs };
}

function decodeXml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}
