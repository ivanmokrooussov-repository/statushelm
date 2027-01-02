import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { describe, it } from "node:test";
import { publisherFirstName, siteName } from "../src/config.ts";
import { downtimeMinutes, formatChartDuration, PERIODS } from "../src/lib/sla.ts";
import {
  calculatorEmbedHtml,
  CHART_IMAGE_PATH,
  CHART_PERIODS,
  chartRows,
  chartShareHtml,
} from "../src/lib/uptimeChart.ts";

describe("uptime downtime chart", () => {
  it("matches the published chart values, rounded to the nearest second", () => {
    assert.deepEqual(
      CHART_PERIODS.map((period) => period.label),
      ["1 day", "1 week", "30-day month", "31-day month", "365-day year"],
    );
    const expected: Record<string, string[]> = {
      "99": ["14 min 24 s", "1 h 40 min 48 s", "7 h 12 min", "7 h 26 min 24 s", "3 d 15 h 36 min"],
      "99.5": ["7 min 12 s", "50 min 24 s", "3 h 36 min", "3 h 43 min 12 s", "1 d 19 h 48 min"],
      "99.9": ["1 min 26 s", "10 min 5 s", "43 min 12 s", "44 min 38 s", "8 h 45 min 36 s"],
      "99.95": ["43 s", "5 min 2 s", "21 min 36 s", "22 min 19 s", "4 h 22 min 48 s"],
      "99.99": ["9 s", "1 min", "4 min 19 s", "4 min 28 s", "52 min 34 s"],
      "99.999": ["1 s", "6 s", "26 s", "27 s", "5 min 15 s"],
    };
    for (const row of chartRows()) {
      assert.deepEqual(row.cells, expected[String(row.percent)], String(row.percent));
    }
    const month = PERIODS.find((period) => period.id === "month30")!;
    assert.equal(formatChartDuration(downtimeMinutes(99.9, month.minutes)), "43 min 12 s");
  });

  it("ships the chart image and share markup", () => {
    assert.equal(existsSync("public/images/uptime-downtime-chart.png"), true);
    assert.equal(CHART_IMAGE_PATH, "/images/uptime-downtime-chart.png");
    assert.match(chartShareHtml, /https:\/\/status\.helmhubtools\.com\/images\/uptime-downtime-chart\.png/);
    assert.match(chartShareHtml, /https:\/\/status\.helmhubtools\.com\/guides\/read-an-uptime-percentage\//);
    assert.doesNotMatch(chartShareHtml, /Draft for Ivan/);
  });
});

describe("approved page additions", () => {
  it("names this StatusHelm on the About page", () => {
    const about = readFileSync("src/pages/about.astro", "utf8");
    assert.match(about, /free website-health checks and uptime calculator site at status\.helmhubtools\.com/);
    assert.match(about, /part of the Helm Hub family/);
    assert.match(about, new RegExp(`published by \\{publisherFirstName\\}`));
    assert.equal(publisherFirstName, "Ivan");
    assert.equal(siteName, "StatusHelm");
    assert.match(about, /not affiliated with other projects or products that use the same name, such as statushelm\.com/);
  });

  it("keeps the embed calculator out of search and copies the iframe from the tool page", () => {
    const embed = readFileSync("src/pages/embed/sla-calculator.astro", "utf8");
    assert.match(embed, /noindex, nofollow/);
    assert.match(embed, /Calculator by StatusHelm/);
    assert.match(embed, /target="_blank"/);
    assert.match(embed, /CheckForm slug=\{check\.slug\}/);
    assert.match(embed, /cloudflareinsights\.com\/beacon\.min\.js/);
    const tool = readFileSync("src/pages/tools/[slug].astro", "utf8");
    assert.match(tool, /\/guides\/read-an-uptime-percentage\/#chart/);
    assert.match(tool, /Copy iframe code/);
    assert.match(calculatorEmbedHtml, /https:\/\/status\.helmhubtools\.com\/embed\/sla-calculator\//);
    assert.match(calculatorEmbedHtml, /height="800"/);
    const config = readFileSync("astro.config.mjs", "utf8");
    assert.match(config, /pathname\.startsWith\("\/embed\/"\)/);
    const headers = readFileSync("public/_headers", "utf8");
    assert.doesNotMatch(headers, /X-Frame-Options/i);
    assert.doesNotMatch(headers, /frame-ancestors/i);
  });

  it("shows the PeerPush badge on the homepage footer and explains it on the privacy page", () => {
    const footer = readFileSync("src/components/Footer.astro", "utf8");
    assert.match(footer, /Astro\.url\.pathname === "\/"/);
    assert.match(footer, /https:\/\/peerpush\.com\/p\/statushelm"/);
    assert.match(footer, /https:\/\/peerpush\.com\/p\/statushelm\/badge\.png/);
    assert.match(footer, /alt="StatusHelm on PeerPush"/);
    const privacy = readFileSync("src/pages/privacy.astro", "utf8");
    assert.match(privacy, /homepage loads a badge image from PeerPush/);
    assert.match(privacy, /IP address and browser information/);
  });
});
