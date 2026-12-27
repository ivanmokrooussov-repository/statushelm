import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { siteUrl, sites } from "../src/config.ts";
import { alternateName, brandDescription, brandFamily, brandLead, organizationJsonLd, sameAs, websiteJsonLd } from "../src/lib/brand.ts";
import { checkCopy } from "../src/lib/checkCopy.ts";
import { checks } from "../src/lib/checks.ts";
import { comparisons } from "../src/lib/comparisons.ts";
import { checkedDecember2026 } from "../src/lib/format.ts";
import { presentRoundup, roundups } from "../src/lib/roundups.ts";
import { requireService } from "../src/lib/services.ts";

function sentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+/).filter((part) => part.trim().length > 0);
}

describe("brand clarity", () => {
  it("states what the site is, with counts, and disambiguates the name", () => {
    assert.match(brandLead, /^StatusHelm is a free website that /);
    assert.match(brandLead, /9 website-health checks/);
    assert.match(brandLead, /43 uptime, status-page, observability, and hosting services/);
    assert.match(brandLead, /14 short guides/);
    assert.match(brandLead, /24 of the listed services showed a free plan/);
    assert.match(brandFamily, /part of the Helm Hub family/);
    assert.match(brandFamily, /not statushelm\.com/);
    assert.match(brandFamily, /not Helm, the Kubernetes package manager/);
    assert.equal(brandDescription, `${brandLead} ${brandFamily}`);
    assert.doesNotMatch(brandDescription, /Ivan|Mokrooussov/);
  });

  it("puts only the existing X profile in sameAs", () => {
    assert.deepEqual(sameAs, [sites.x]);
    assert.equal(sites.x, "https://x.com/Mokroousso49370");
    assert.equal(sites.helmHub, "https://helmhubtools.com");
    assert.equal(sites.dataHelm, "https://data.helmhubtools.com");
    for (const entry of [organizationJsonLd(), websiteJsonLd()]) {
      assert.equal(entry["@context"], "https://schema.org");
      assert.deepEqual(entry.alternateName, alternateName);
      assert.deepEqual(entry.sameAs, sameAs);
      assert.equal(entry.description, brandDescription);
      assert.equal(entry.url, `${siteUrl}/`);
      JSON.parse(JSON.stringify(entry));
    }
    assert.equal(organizationJsonLd()["@type"], "Organization");
    assert.equal(websiteJsonLd()["@type"], "WebSite");
    const parent = organizationJsonLd().parentOrganization as { url: string };
    assert.equal(parent.url, "https://helmhubtools.com");
  });
});

describe("tool answer pages", () => {
  it("gives every check a direct answer, an example, questions, and related tools", () => {
    assert.equal(checks.length, 9);
    const local = new Set(["security-headers", "sla-calculator", "postmortem", "status-codes"]);
    for (const check of checks) {
      const copy = checkCopy[check.slug];
      assert.ok(copy, check.slug);
      const count = sentences(copy.answer).length;
      assert.ok(count >= 2 && count <= 3, `${check.slug} has ${count} sentences`);
      assert.ok(copy.faqs.length >= 3 && copy.faqs.length <= 5, check.slug);
      assert.ok(copy.example.length >= 2, check.slug);
      assert.ok(copy.related.length >= 2 && copy.related.length <= 4, check.slug);
      for (const faq of copy.faqs) {
        assert.equal(faq.q.trim(), faq.q);
        assert.ok(faq.a.length > 20, faq.q);
      }
      const saysUploaded = /nothing you type is uploaded/i.test(copy.answer);
      assert.equal(saysUploaded, local.has(check.slug), check.slug);
      assert.equal(check.sends === null, local.has(check.slug), check.slug);
    }
  });
});

describe("cited pages", () => {
  it("adds best, alternatives, and vs pages without replacing older comparisons", () => {
    assert.deepEqual(roundups.map((roundup) => roundup.slug), [
      "best-free-status-page-tools",
      "best-free-uptime-monitoring",
      "uptime-monitoring-alternatives",
    ]);
    const verdictSlugs = comparisons.filter((pair) => pair.verdict).map((pair) => pair.slug).sort();
    assert.deepEqual(verdictSlugs, [
      "better-stack-vs-statuscake",
      "netlify-vs-vercel",
      "uptime-kuma-vs-uptimerobot",
      "uptimerobot-vs-oh-dear",
    ]);
    assert.equal(comparisons.find((pair) => pair.slug === "uptimerobot-vs-better-stack")?.verdict, undefined);
    assert.equal(checkedDecember2026, "Checked December 2026");
  });

  it("keeps third-party numbers inside the stored vendor notes", () => {
    const note = (id: string) => `${requireService(id).free_note} ${requireService(id).pricing_model}`;
    assert.match(note("uptimerobot"), /50 monitors/);
    assert.match(note("uptimerobot"), /5-minute/);
    assert.match(note("uptimerobot"), /basic status page/);
    assert.match(note("better-stack"), /10 monitors and heartbeats/);
    assert.match(note("better-stack"), /1 status page/);
    assert.match(note("statuscake"), /1 SSL monitor/);
    assert.match(note("hetrixtools"), /15 uptime monitors/);
    assert.match(note("hetrixtools"), /every minute/);
    assert.match(note("oh-dear"), /10-day free trial/);
    assert.match(note("updown"), /1 credit equals 1 check/);
    assert.match(note("healthchecks"), /20 cron jobs/);
    assert.match(note("pingdom"), /did not show a permanent free plan/);
    assert.match(note("cachet"), /No hosted plan was shown/);
    assert.match(note("uptime-kuma"), /No hosted plan was shown/);
    assert.match(requireService("instatus").free_note, /status page/);
    assert.match(requireService("instatus").free_note, /15 monitors checked every 2 minutes/);
    assert.equal(requireService("atlassian-statuspage").free_tier, "yes");
    for (const roundup of roundups) {
      const presented = presentRoundup(roundup);
      assert.match(presented.checkedNote, /^Checked December 2026/);
      assert.match(presented.verdictText, /^Verdict\. /);
      assert.ok(presented.faqs.length >= 3 && presented.faqs.length <= 5, roundup.slug);
      JSON.parse(JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: presented.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      }));
    }
  });
});
