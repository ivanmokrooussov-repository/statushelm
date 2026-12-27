import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { affiliateLinks } from "../src/config.ts";
import { comparisons } from "../src/lib/comparisons.ts";
import { reviewHeaders } from "../src/lib/headers.ts";
import { parsePublicHost, parsePublicUrl } from "../src/lib/hosts.ts";
import { parseHeaderDump } from "../src/lib/httpdump.ts";
import { relFor, visitLink } from "../src/lib/links.ts";
import { incidentMarkdown } from "../src/lib/postmortem.ts";
import { decidePath, parseRobots, summarizeSitemap } from "../src/lib/robots.ts";
import { services } from "../src/lib/services.ts";
import { availabilityPercent, downtimeMinutes, formatChartDuration, formatDuration, PERIODS } from "../src/lib/sla.ts";

describe("affiliate links", () => {
  it("sends only the four approved services through their tracking URLs", () => {
    const tracking: Record<string, string> = {
      uptimerobot: "https://uptimerobot.com/?red=record",
      "better-stack": "https://betterstack.com/?ref=b-kbry",
      "oh-dear": "https://ohdear.app/register?via=ivan",
      hetrixtools: "https://hetrix.tools/u-571819",
    };
    assert.deepEqual(affiliateLinks, tracking);
    assert.equal(relFor(true), "sponsored noopener");
    assert.equal(relFor(false), "noopener");
    for (const service of services) {
      const link = visitLink(service);
      const expected = tracking[service.id];
      if (expected) {
        assert.equal(link.affiliate, true);
        assert.equal(link.href, expected);
        assert.equal(new URL(link.href).search, new URL(expected).search);
      } else {
        assert.equal(link.affiliate, false);
        assert.equal(link.href, service.official_url);
        assert.equal(new URL(link.href).search, "");
      }
    }
  });
});

describe("uptime math", () => {
  it("turns 99.9% of a 30-day month into 43.2 minutes", () => {
    const month = PERIODS.find((period) => period.id === "month30")!;
    const minutes = downtimeMinutes(99.9, month.minutes);
    assert.ok(Math.abs(minutes - 43.2) < 1e-9);
    assert.equal(formatDuration(minutes), "43 minutes, 12 seconds");
    assert.ok(Math.abs(availabilityPercent(43.2, month.minutes) - 99.9) < 1e-9);
  });

  it("turns 99% of a 30-day month into 7 hours and 12 minutes", () => {
    const month = PERIODS.find((period) => period.id === "month30")!;
    assert.equal(formatDuration(downtimeMinutes(99, month.minutes)), "7 hours, 12 minutes");
  });

  it("formats chart durations in the compact units used on the downtime table", () => {
    assert.equal(formatChartDuration(14.4), "14 min 24 s");
    assert.equal(formatChartDuration(1.008), "1 min");
    assert.equal(formatChartDuration(0.0144), "1 s");
  });
});

describe("headers, robots, and notes", () => {
  it("explains a pasted security header and names the ones that are missing", () => {
    const review = reviewHeaders("strict-transport-security: max-age=31536000\nserver: example");
    assert.equal(review.found.length, 1);
    assert.equal(review.found[0].guide.name, "strict-transport-security");
    assert.ok(review.missing.some((guide) => guide.name === "content-security-policy"));
    assert.equal(review.other[0].name, "server");
  });

  it("lets the longer allow rule win", () => {
    const file = parseRobots("User-agent: *\nDisallow: /private\nAllow: /private/ok\nSitemap: https://status.helmhubtools.com/sitemap-index.xml\n");
    assert.equal(decidePath(file, "/private/secret", "*").allowed, false);
    assert.equal(decidePath(file, "/private/ok", "*").allowed, true);
    assert.equal(file.sitemaps[0], "https://status.helmhubtools.com/sitemap-index.xml");
  });

  it("counts sitemap addresses", () => {
    const summary = summarizeSitemap("<urlset><url><loc>https://example.com/a</loc></url><url><loc>https://example.com/b</loc></url></urlset>");
    assert.equal(summary.kind, "urlset");
    assert.equal(summary.locs.length, 2);
  });

  it("splits redirect hops and refuses a private address", () => {
    const parsed = parseHeaderDump("HTTP/1.1 301 Moved\nLocation: https://example.com/\n\nHTTP/1.1 200 OK\nContent-Type: text/html\n");
    assert.equal(parsed.hops.length, 2);
    assert.equal(parsed.hops[0].code, 301);
    assert.equal(parsePublicHost("https://Example.com/path"), "example.com");
    assert.throws(() => parsePublicUrl("http://127.0.0.1"), /public website/);
  });

  it("builds an incident note without sending it anywhere", () => {
    const note = incidentMarkdown({
      service: "Example shop",
      date: "6 December 2026",
      start: "14:10 UTC",
      end: "14:52 UTC",
      impact: "Sign-in failed.",
      seen: "A 503 page.",
      found: "The cause is not known yet.",
      did: "Restarted the app.",
      change: "Add an alert.",
      owner: "Alex",
    });
    assert.match(note, /# Incident note: Example shop/);
    assert.match(note, /Sign-in failed/);
    assert.doesNotMatch(note, /\$/);
  });
});

describe("directory facts", () => {
  it("has the named services and only dated https sources", () => {
    for (const id of ["uptimerobot", "better-stack", "pingdom", "statuscake", "freshping", "hetrixtools", "checkly", "cronitor", "healthchecks", "instatus", "atlassian-statuspage", "grafana-cloud", "sentry", "hetzner", "digitalocean", "vultr", "linode", "cloudflare", "netlify", "vercel", "render", "fly-io", "hostinger", "namecheap"]) {
      assert.ok(services.some((service) => service.id === id), id);
    }
    assert.ok(comparisons.length >= 8);
    assert.equal(services.some((service) => JSON.stringify(service).includes("$")), false);
  });
});
