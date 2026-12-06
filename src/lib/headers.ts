export interface HeaderLine {
  name: string;
  value: string;
}

export interface HeaderGuide {
  name: string;
  plain: string;
}

/** Plain-language notes. Presence is not a score. */
export const HEADER_GUIDE: HeaderGuide[] = [
  {
    name: "strict-transport-security",
    plain: "Tells the browser to keep using HTTPS for this site for a while, so a later visit does not start on plain HTTP.",
  },
  {
    name: "content-security-policy",
    plain: "Lists where the page is allowed to load scripts, images, and other pieces from. A tight list makes it harder for an injected script to run.",
  },
  {
    name: "x-frame-options",
    plain: "Older way to say whether other sites may embed this page in a frame. Often used to make clickjacking harder. A content security policy frame-ancestors rule is the newer way.",
  },
  {
    name: "x-content-type-options",
    plain: "When the value is nosniff, the browser does not guess the file type. That stops some attacks that rely on a browser treating a file as a script.",
  },
  {
    name: "referrer-policy",
    plain: "Controls how much of the page address is sent when someone clicks a link to another site.",
  },
  {
    name: "permissions-policy",
    plain: "Turns browser features such as camera, microphone, or location on or off for the page and for anything it embeds.",
  },
  {
    name: "cross-origin-opener-policy",
    plain: "Can separate this tab from the page that opened it, which closes one path for cross-site attacks.",
  },
  {
    name: "cross-origin-resource-policy",
    plain: "Says which other sites are allowed to load this response.",
  },
  {
    name: "cross-origin-embedder-policy",
    plain: "Requires embedded documents to opt in before they can be loaded. Used by sites that need stronger isolation.",
  },
];

export function parseHeaderLines(text: string): HeaderLine[] {
  const lines: HeaderLine[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || /^HTTP\/\d/i.test(line)) continue;
    const split = line.indexOf(":");
    if (split <= 0) continue;
    const name = line.slice(0, split).trim();
    const value = line.slice(split + 1).trim();
    if (name) lines.push({ name, value });
  }
  return lines;
}

export interface HeaderReview {
  found: { guide: HeaderGuide; value: string }[];
  missing: HeaderGuide[];
  other: HeaderLine[];
}

export function reviewHeaders(text: string): HeaderReview {
  const parsed = parseHeaderLines(text);
  if (parsed.length === 0) throw new Error("Paste at least one header line, such as strict-transport-security: max-age=31536000.");
  const byName = new Map<string, string>();
  for (const line of parsed) byName.set(line.name.toLowerCase(), line.value);
  const known = new Set(HEADER_GUIDE.map((guide) => guide.name));
  return {
    found: HEADER_GUIDE.filter((guide) => byName.has(guide.name)).map((guide) => ({ guide, value: byName.get(guide.name) ?? "" })),
    missing: HEADER_GUIDE.filter((guide) => !byName.has(guide.name)),
    other: parsed.filter((line) => !known.has(line.name.toLowerCase())),
  };
}
