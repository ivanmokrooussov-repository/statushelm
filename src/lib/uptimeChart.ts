import { siteUrl } from "../config.ts";
import { COMMON_TARGETS, downtimeMinutes, formatChartDuration } from "./sla.ts";

export const CHART_IMAGE_PATH = "/images/uptime-downtime-chart.png";
export const CHART_GUIDE_PATH = "/guides/read-an-uptime-percentage/";
export const CHART_IMAGE_ALT =
  "Table of allowed downtime for 99% to 99.999% uptime over a day, a week, a month and a year";

/** Periods shown on the published chart. A year is counted as 365 days. */
export const CHART_PERIODS = [
  { id: "day", label: "1 day", minutes: 24 * 60 },
  { id: "week", label: "1 week", minutes: 7 * 24 * 60 },
  { id: "month30", label: "30-day month", minutes: 30 * 24 * 60 },
  { id: "month31", label: "31-day month", minutes: 31 * 24 * 60 },
  { id: "year365", label: "365-day year", minutes: 365 * 24 * 60 },
] as const;

export const CHART_TARGETS = COMMON_TARGETS;

export function chartRows() {
  return CHART_TARGETS.map((percent) => ({
    percent,
    highlight: percent === 99.9,
    cells: CHART_PERIODS.map((period) => formatChartDuration(downtimeMinutes(percent, period.minutes))),
  }));
}

export const chartShareHtml = `<a href="${siteUrl}${CHART_GUIDE_PATH}">
  <img src="${siteUrl}${CHART_IMAGE_PATH}"
       alt="${CHART_IMAGE_ALT}"
       width="800">
</a>
<br>Chart: <a href="${siteUrl}${CHART_GUIDE_PATH}">StatusHelm uptime downtime chart</a>`;

export const EMBED_CALCULATOR_PATH = "/embed/sla-calculator/";
export const CALCULATOR_PATH = "/tools/sla-calculator/";

export const calculatorEmbedHtml = `<iframe src="${siteUrl}${EMBED_CALCULATOR_PATH}" title="Uptime and downtime calculator by StatusHelm" width="100%" height="800" style="border:0" loading="lazy"></iframe>`;
