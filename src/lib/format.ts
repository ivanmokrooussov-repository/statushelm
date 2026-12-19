export const FREE_LABEL: Record<string, string> = {
  yes: "Free plan",
  trial_only: "Trial only",
  no: "No free plan found",
  unknown: "Unknown",
};

export const OSS_LABEL: Record<string, string> = {
  yes: "Open source",
  not_stated: "Not stated",
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Label used on comparison tables that were read in December 2026. */
export const checkedDecember2026 = "Checked December 2026";

export function longDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function sourceLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/$/, "");
    return `${parsed.host.replace(/^www\./, "")}${path}`;
  } catch {
    return url;
  }
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      default: return "&#39;";
    }
  });
}
