import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseAnswers, recommend, type Answers } from "../src/lib/chooser.ts";
import { services } from "../src/lib/services.ts";

function ids(answers: Answers): string[] {
  return recommend(answers).providers.map((provider) => provider.id);
}

describe("hosting chooser", () => {
  it("rejects a half-filled form", () => {
    assert.equal(parseAnswers({ site: "static" }), null);
    assert.equal(parseAnswers({ site: "static", comfort: "hands-off", budget: "free", traffic: "small", region: "mars" }), null);
  });

  it("suggests free static hosts and leaves out a virtual server", () => {
    const answers = parseAnswers({ site: "static", comfort: "hands-off", budget: "free", traffic: "small", region: "anywhere" })!;
    const result = recommend(answers);
    const names = ids(answers);
    for (const id of ["cloudflare", "digitalocean", "github-pages", "netlify", "render", "vercel"]) {
      assert.ok(names.includes(id), id);
    }
    assert.equal(names.includes("hetzner"), false);
    assert.ok(result.types.some((type) => type.id === "static"));
    assert.equal(result.databases.length, 0);
    assert.equal(JSON.stringify(result).includes("$"), false);
    assert.ok(result.notes.some((note) => note.includes("not a test")));
  });

  it("suggests managed WordPress in Europe when the bill should stay small", () => {
    const names = ids({ site: "wordpress", comfort: "hands-off", budget: "low", traffic: "small", region: "europe" });
    assert.deepEqual(names, ["hostinger", "kinsta", "siteground"]);
  });

  it("suggests European virtual servers when you want the machine", () => {
    const result = recommend({ site: "app", comfort: "server", budget: "flexible", traffic: "growing", region: "europe" });
    const names = result.providers.map((provider) => provider.id);
    for (const id of ["hetzner", "scaleway", "vultr", "linode", "upcloud", "contabo", "lightsail", "digitalocean"]) {
      assert.ok(names.includes(id), id);
    }
    assert.equal(names.includes("ovhcloud"), false);
    assert.equal(names.includes("cloudflare"), false);
    assert.ok(result.types.some((type) => type.id === "vps"));
    assert.ok(result.notes.some((note) => /growing/i.test(note)));
  });

  it("suggests a free app platform in North America and a database beside it", () => {
    const result = recommend({ site: "api", comfort: "some", budget: "free", traffic: "small", region: "north-america" });
    const names = result.providers.map((provider) => provider.id);
    for (const id of ["cloudflare", "fly-io", "netlify", "railway", "render", "vercel"]) {
      assert.ok(names.includes(id), id);
    }
    assert.equal(names.includes("hetzner"), false);
    assert.ok(result.databases.some((provider) => provider.id === "supabase"));
    assert.ok(result.databases.some((provider) => provider.id === "neon"));
    assert.ok(result.databases.every((provider) => provider.reasons.some((reason) => /beside the app/i.test(reason))));
  });

  it("warns that a busy site can outgrow a free plan", () => {
    const result = recommend({ site: "app", comfort: "hands-off", budget: "free", traffic: "busy", region: "europe" });
    assert.ok(result.providers.length > 0);
    assert.ok(result.notes.some((note) => /outgrows a free allowance/i.test(note)));
    assert.equal(result.providers.some((provider) => provider.id === "railway"), true);
    assert.equal(result.providers.some((provider) => provider.id === "koyeb"), false);
  });

  it("offers a static host for a hands-off blog and does not invent a free WordPress plan", () => {
    const result = recommend({ site: "blog", comfort: "hands-off", budget: "free", traffic: "unsure", region: "anywhere" });
    assert.ok(result.types.some((type) => type.id === "static"));
    assert.ok(result.types.some((type) => type.id === "wordpress"));
    assert.ok(result.providers.some((provider) => provider.id === "github-pages"));
    assert.equal(result.providers.some((provider) => provider.id === "kinsta"), false);
  });

  it("keeps every hosting starting price tied to a page we list", () => {
    const hosts = services.filter((service) => service.fits?.length);
    assert.ok(hosts.length >= 26);
    for (const host of hosts) {
      assert.ok(host.regions, host.id);
      if (host.starting_price) {
        assert.ok(host.source_urls.includes(host.starting_price.source_url), host.id);
        assert.equal(host.starting_price.summary.includes("$"), false);
      }
      for (const kind of host.managed_kinds ?? []) assert.ok(host.fits?.includes(kind), host.id);
    }
  });
});
