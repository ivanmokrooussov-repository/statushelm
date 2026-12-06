import { affiliateLinks } from "../config.ts";
import type { Service } from "./types.ts";

export function visitLink(service: Service): { href: string; affiliate: boolean } {
  const tracking = affiliateLinks[service.id]?.trim();
  if (tracking) return { href: tracking, affiliate: true };
  return { href: service.official_url, affiliate: false };
}

export const relFor = (affiliate: boolean) => (affiliate ? "sponsored noopener" : "noopener");

export const anyAffiliate = (list: Service[]) => list.some((service) => Boolean(affiliateLinks[service.id]?.trim()));
