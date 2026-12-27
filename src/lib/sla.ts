export const PERIODS = [
  { id: "day", label: "1 day", minutes: 24 * 60 },
  { id: "week", label: "7 days", minutes: 7 * 24 * 60 },
  { id: "month30", label: "30-day month", minutes: 30 * 24 * 60 },
  { id: "month31", label: "31-day month", minutes: 31 * 24 * 60 },
  { id: "year365", label: "365-day year", minutes: 365 * 24 * 60 },
  { id: "year366", label: "366-day year", minutes: 366 * 24 * 60 },
] as const;

export type PeriodId = (typeof PERIODS)[number]["id"];

export function periodById(id: string) {
  return PERIODS.find((period) => period.id === id);
}

/** Minutes of downtime allowed by an availability percentage. 100 means no downtime. */
export function downtimeMinutes(percent: number, periodMinutes: number): number {
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new Error("Enter an availability percentage from 0 to 100.");
  }
  if (!Number.isFinite(periodMinutes) || periodMinutes <= 0) throw new Error("Pick a time period.");
  return (periodMinutes * (100 - percent)) / 100;
}

/** Availability percentage given a count of downtime minutes. */
export function availabilityPercent(downMinutes: number, periodMinutes: number): number {
  if (!Number.isFinite(downMinutes) || downMinutes < 0) throw new Error("Downtime cannot be negative.");
  if (!Number.isFinite(periodMinutes) || periodMinutes <= 0) throw new Error("Pick a time period.");
  if (downMinutes > periodMinutes) throw new Error("Downtime cannot be longer than the period you picked.");
  return ((periodMinutes - downMinutes) / periodMinutes) * 100;
}

export function formatDuration(totalMinutes: number): string {
  const sign = totalMinutes < 0 ? "-" : "";
  const totalSeconds = Math.round(Math.abs(totalMinutes) * 60);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days} day${days === 1 ? "" : "s"}`);
  if (hours) parts.push(`${hours} hour${hours === 1 ? "" : "s"}`);
  if (minutes) parts.push(`${minutes} minute${minutes === 1 ? "" : "s"}`);
  if (seconds || parts.length === 0) parts.push(`${seconds} second${seconds === 1 ? "" : "s"}`);
  return sign + parts.join(", ");
}

/** Compact duration for the downtime chart, rounded to the nearest second. */
export function formatChartDuration(totalMinutes: number): string {
  const totalSeconds = Math.round(Math.abs(totalMinutes) * 60);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days} d`);
  if (hours) parts.push(`${hours} h`);
  if (minutes) parts.push(`${minutes} min`);
  if (seconds) parts.push(`${seconds} s`);
  if (parts.length === 0) parts.push("0 s");
  return parts.join(" ");
}

export function formatMinutes(totalMinutes: number): string {
  const rounded = Math.round(totalMinutes * 100) / 100;
  return `${rounded.toLocaleString("en-US", { maximumFractionDigits: 2 })} minutes`;
}

export function formatPercent(value: number): string {
  return `${(Math.round(value * 1000) / 1000).toLocaleString("en-US", { maximumFractionDigits: 3 })}%`;
}

export const COMMON_TARGETS = [99, 99.5, 99.9, 99.95, 99.99, 99.999];
