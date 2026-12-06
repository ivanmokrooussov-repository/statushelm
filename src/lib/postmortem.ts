export interface IncidentInput {
  service: string;
  date: string;
  start: string;
  end: string;
  impact: string;
  seen: string;
  found: string;
  did: string;
  change: string;
  owner: string;
}

function line(value: string, fallback: string): string {
  const trimmed = value.trim();
  return trimmed || fallback;
}

export function incidentMarkdown(input: IncidentInput): string {
  const service = line(input.service, "Unnamed service");
  return [
    `# Incident note: ${service}`,
    "",
    `- Date: ${line(input.date, "not set")}`,
    `- Started: ${line(input.start, "not set")}`,
    `- Ended: ${line(input.end, "still open, or end time not set")}`,
    `- Owner: ${line(input.owner, "not set")}`,
    "",
    "## Who was affected",
    "",
    line(input.impact, "Not filled in."),
    "",
    "## What people saw",
    "",
    line(input.seen, "Not filled in."),
    "",
    "## What we found",
    "",
    line(input.found, "Not filled in. Say so if the cause is still unknown."),
    "",
    "## What we did",
    "",
    line(input.did, "Not filled in."),
    "",
    "## What we will change",
    "",
    line(input.change, "Not filled in."),
    "",
    "---",
    "",
    "Short version for a status page: say what broke, who was affected, what you are doing, and when you will update again. Leave blame out of the public note.",
    "",
  ].join("\n");
}
