import { services as raw } from "../data/services.ts";
import { categoryByName } from "./categories.ts";
import type { Service } from "./types.ts";

export const byName = (a: Service, b: Service) => a.name.localeCompare(b.name, "en", { sensitivity: "base" });
export const services: Service[] = raw.slice().sort(byName);
export const serviceById = new Map(services.map((service) => [service.id, service]));

export function requireService(id: string): Service {
  const service = serviceById.get(id);
  if (!service) throw new Error(`No service with id "${id}".`);
  return service;
}

export const servicesInCategory = (name: string) => services.filter((service) => service.category === name);

const FREE = ["yes", "trial_only", "no", "unknown"];
const OSS = ["yes", "not_stated"];
const seen = new Set<string>();
for (const service of services) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(service.id)) throw new Error(`${service.name}: id must be lowercase`);
  if (seen.has(service.id)) throw new Error(`Duplicate id ${service.id}`);
  seen.add(service.id);
  if (!categoryByName(service.category)) throw new Error(`${service.name}: unknown category ${service.category}`);
  if (!FREE.includes(service.free_tier)) throw new Error(`${service.name}: free_tier`);
  if (!OSS.includes(service.open_source)) throw new Error(`${service.name}: open_source`);
  if (!service.official_url.startsWith("https://")) throw new Error(`${service.name}: official_url must be https`);
  if (service.official_url.includes("?")) throw new Error(`${service.name}: official_url must not carry a query`);
  if (service.repo_url && !service.repo_url.startsWith("https://")) throw new Error(`${service.name}: repo_url`);
  if (service.open_source === "yes" && !service.repo_url) throw new Error(`${service.name}: open source needs a repo URL`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(service.date_verified)) throw new Error(`${service.name}: date_verified`);
  if (!service.source_urls.length) throw new Error(`${service.name}: needs a source URL`);
  for (const url of service.source_urls) if (!url.startsWith("https://")) throw new Error(`${service.name}: source must be https`);
  const blob = `${service.description} ${service.free_note} ${service.pricing_model}`;
  if (blob.includes("$")) throw new Error(`${service.name}: do not put a dollar sign in the data file`);
}
