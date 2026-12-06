import { services } from "./services.ts";
import type { HostingKind, Service } from "./types.ts";

export type SiteType = "static" | "blog" | "wordpress" | "app" | "api";
export type Comfort = "hands-off" | "some" | "server";
export type Budget = "free" | "low" | "flexible";
export type Traffic = "small" | "growing" | "busy" | "unsure";
export type RegionChoice = "europe" | "north-america" | "anywhere";

export interface Answers {
  site: SiteType;
  comfort: Comfort;
  budget: Budget;
  traffic: Traffic;
  region: RegionChoice;
}

export interface TypeSuggestion {
  id: HostingKind;
  title: string;
  reason: string;
}

export interface ProviderSuggestion {
  id: string;
  name: string;
  href: string;
  reasons: string[];
}

export interface Recommendation {
  types: TypeSuggestion[];
  providers: ProviderSuggestion[];
  databases: ProviderSuggestion[];
  notes: string[];
  /** How many hosts matched before the short list was cut. */
  matched: number;
}

const TITLES: Record<HostingKind, string> = {
  static: "Static hosting",
  wordpress: "WordPress or shared hosting",
  paas: "An app platform",
  vps: "A virtual server",
  database: "A managed database",
};

const KIND_BLURB: Record<HostingKind, string> = {
  static: "The host serves files as they are. You do not run a server.",
  wordpress: "The company runs the panel and the updates. You write the site.",
  paas: "You connect a repository or hand over the app. The company runs it.",
  vps: "You get a machine. You install the system, the updates, and the backups.",
  database: "This holds the data. It is not where the website files live.",
};

export function wantedKinds(answers: Answers): HostingKind[] {
  const { site, comfort } = answers;
  if (site === "static") return comfort === "server" ? ["vps", "static"] : ["static"];
  if (site === "blog") {
    if (comfort === "server") return ["vps", "wordpress", "static"];
    if (comfort === "hands-off") return ["wordpress", "static"];
    return ["static", "wordpress", "paas"];
  }
  if (site === "wordpress") return comfort === "server" ? ["vps", "wordpress"] : ["wordpress"];
  if (comfort === "server") return ["vps", "paas"];
  if (comfort === "hands-off") return ["paas"];
  return ["paas", "vps"];
}

function typeReason(kind: HostingKind, answers: Answers): string {
  const lead = KIND_BLURB[kind];
  if (kind === "static" && answers.site === "blog") {
    return `${lead} A blog can be a set of pages built on your computer and uploaded, if you do not need WordPress specifically.`;
  }
  if (kind === "wordpress" && answers.site === "blog") {
    return `${lead} Pick this if you want the familiar WordPress editor rather than a folder of files.`;
  }
  if (kind === "vps" && answers.comfort !== "server") {
    return `${lead} It is on the list because you said you can handle some of the server, or because the site type sometimes needs one.`;
  }
  if (kind === "paas" && answers.comfort === "server") {
    return `${lead} It is the lighter option if you decide you do not want to patch a machine.`;
  }
  if (kind === "wordpress" && answers.comfort === "server") {
    return `${lead} You can still install WordPress yourself on a virtual server. A managed plan is the version where you do not.`;
  }
  return lead;
}

function regionOk(service: Service, region: RegionChoice): boolean {
  if (region === "anywhere") return true;
  const tags = service.region_tags ?? [];
  return tags.includes(region) || tags.includes("global");
}

function priceOk(service: Service, budget: Budget, allowTrial: boolean): boolean {
  if (budget === "flexible") return true;
  if (service.free_tier === "yes") return true;
  if (service.free_tier === "trial_only") return allowTrial || budget === "low";
  if (budget === "low") return Boolean(service.starting_price);
  return false;
}

function kindHit(service: Service, kinds: HostingKind[], comfort: Comfort): boolean {
  const fits = (service.fits ?? []).filter((kind) => kind !== "database" && kinds.includes(kind));
  if (!fits.length) return false;
  if (comfort === "hands-off") {
    const managed = service.managed_kinds ?? [];
    return fits.some((kind) => managed.includes(kind));
  }
  return true;
}

function byName(a: Service, b: Service): number {
  return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
}

function providerReasons(service: Service, answers: Answers, kinds: HostingKind[]): string[] {
  const reasons: string[] = [];
  if (kinds.length === 1 && kinds[0] === "database") {
    reasons.push("Use this beside the app host. It stores the data. It does not serve the website files.");
  }
  const managed = service.managed_kinds ?? [];
  const relevant = (service.fits ?? []).filter((kind) => kinds.includes(kind) && kind !== "database");
  if (relevant.some((kind) => managed.includes(kind))) {
    reasons.push("You do not administer the operating system for this part of the product.");
  } else if (service.fits?.includes("vps")) {
    reasons.push("This is a server you administer, including updates and backups.");
  }
  if (service.free_tier === "yes") reasons.push("Their own page shows a free allowance. The limits are on the service page.");
  else if (service.free_tier === "trial_only") reasons.push("Only a trial was shown, not a plan that stays free.");
  else if (answers.budget !== "free" && service.starting_price) {
    reasons.push(`A starting price was on the pricing page: ${service.starting_price.summary}.`);
  }
  if (answers.region === "anywhere") {
    if (service.region_tags?.includes("global")) reasons.push("Their page describes a worldwide network rather than one city you pick.");
  } else if (service.region_tags?.includes("global")) {
    reasons.push("Their page describes a worldwide network, so it is not limited to one region on the form.");
  } else if (service.region_tags?.includes(answers.region)) {
    reasons.push(answers.region === "europe"
      ? "Their own page lists at least one location in Europe."
      : "Their own page lists at least one location in North America.");
  }
  return reasons;
}

function toSuggestion(service: Service, answers: Answers, kinds: HostingKind[]): ProviderSuggestion {
  return {
    id: service.id,
    name: service.name,
    href: `/services/${service.id}/`,
    reasons: providerReasons(service, answers, kinds),
  };
}

function pick(list: Service[], primary: HostingKind, comfort: Comfort): Service[] {
  const main = list.filter((service) => service.fits?.includes(primary)).sort(byName);
  const other = list.filter((service) => !service.fits?.includes(primary)).sort(byName);
  if (comfort === "server" && primary === "vps") return main.slice(0, 8);
  const reserve = other.length && main.length > 5 ? Math.min(3, other.length) : 0;
  const mainTake = Math.min(main.length, 8 - reserve);
  const otherTake = Math.min(other.length, 8 - mainTake);
  return [...main.slice(0, mainTake), ...other.slice(0, otherTake)];
}

export function recommend(answers: Answers): Recommendation {
  const kinds = wantedKinds(answers);
  const hosting = services.filter((service) => service.fits?.length);
  const freeExists = hosting.some((service) => service.free_tier === "yes" && kindHit(service, kinds, answers.comfort) && regionOk(service, answers.region));
  const allowTrial = answers.budget === "free" && !freeExists;

  const matched = hosting.filter((service) =>
    kindHit(service, kinds, answers.comfort) && regionOk(service, answers.region) && priceOk(service, answers.budget, allowTrial),
  );
  const chosen = pick(matched, kinds[0], answers.comfort);

  const wantDatabase = answers.site === "app" || answers.site === "api";
  const chosenIds = new Set(chosen.map((service) => service.id));
  const databases = wantDatabase
    ? hosting
      .filter((service) => (service.managed_kinds ?? []).includes("database"))
      .filter((service) => service.fits?.length === 1 || !chosenIds.has(service.id))
      .filter((service) => regionOk(service, answers.region) && priceOk(service, answers.budget, true))
      .sort((a, b) => {
        const aOnly = a.fits?.length === 1 ? 0 : 1;
        const bOnly = b.fits?.length === 1 ? 0 : 1;
        return aOnly - bOnly || byName(a, b);
      })
      .slice(0, 4)
    : [];

  const notes = [
    "This is a reading of the directory. It is not a test, a ranking, or a saved profile.",
  ];
  if (answers.region !== "anywhere") {
    notes.push("Hosts that did not list a matching location on their own page are left out, including hosts that only said they have data centers somewhere.");
  }
  if (answers.budget === "free" && answers.traffic === "busy") {
    notes.push("A busy site often outgrows a free allowance. Read the limits on each row, and the guide to free tiers, before you depend on one.");
  } else if (answers.traffic === "growing") {
    notes.push("A growing site should have a paid step above the free allowance. The starting price, when we have one, is the figure from the pricing page.");
  } else if (answers.traffic === "small") {
    notes.push("A small or new site can start on a free allowance or a small paid plan. Check the renewal price, not only the first-term price.");
  }
  if (answers.budget === "free" && allowTrial) {
    notes.push("No lasting free plan matched. The rows below are trials, which end.");
  }
  const missing = kinds.filter((kind) => kind !== "database" && !chosen.some((service) => service.fits?.includes(kind)));
  if (missing.length && chosen.length) {
    notes.push(`Nothing in the short list is only ${missing.map((kind) => TITLES[kind].toLowerCase()).join(" or ")}. The other matches are under that heading in the directory.`);
  }
  if (!chosen.length) {
    notes.push("No listed host matched every answer. Widen the region or the budget, or read the hosting guides and choose from the full list.");
  } else if (matched.length > chosen.length) {
    notes.push(`Showing ${chosen.length} of ${matched.length} matches. The rest are in the directory, in alphabetical order.`);
  }

  return {
    types: kinds.map((id) => ({ id, title: TITLES[id], reason: typeReason(id, answers) })),
    providers: chosen.map((service) => toSuggestion(service, answers, kinds)),
    databases: databases.map((service) => toSuggestion(service, answers, ["database"])),
    notes,
    matched: matched.length,
  };
}

const SITES: SiteType[] = ["static", "blog", "wordpress", "app", "api"];
const COMFORTS: Comfort[] = ["hands-off", "some", "server"];
const BUDGETS: Budget[] = ["free", "low", "flexible"];
const TRAFFIC: Traffic[] = ["small", "growing", "busy", "unsure"];
const REGIONS: RegionChoice[] = ["europe", "north-america", "anywhere"];

export function parseAnswers(input: Record<string, string>): Answers | null {
  const site = input.site as SiteType;
  const comfort = input.comfort as Comfort;
  const budget = input.budget as Budget;
  const traffic = input.traffic as Traffic;
  const region = input.region as RegionChoice;
  if (!SITES.includes(site) || !COMFORTS.includes(comfort) || !BUDGETS.includes(budget) || !TRAFFIC.includes(traffic) || !REGIONS.includes(region)) {
    return null;
  }
  return { site, comfort, budget, traffic, region };
}
