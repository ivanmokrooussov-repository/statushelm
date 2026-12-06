import type { Category } from "./types.ts";

export const categories: Category[] = [
  {
    slug: "uptime-monitoring",
    name: "Uptime monitoring",
    summary: "Services that check a URL or a port on a timer and can email you when it fails.",
    icon: "UP",
  },
  {
    slug: "status-pages",
    name: "Status pages",
    summary: "A public page where you tell visitors what is working and what is not.",
    icon: "ST",
  },
  {
    slug: "observability",
    name: "Observability",
    summary: "Hosted tools for errors, logs, and metrics after something has already broken.",
    icon: "OB",
  },
  {
    slug: "cloud-servers",
    name: "Cloud servers",
    summary: "A virtual machine you administer, often called a VPS.",
    icon: "VM",
  },
  {
    slug: "app-hosting",
    name: "App and static hosting",
    summary: "Platforms that publish a site or an app without you managing the operating system.",
    icon: "AP",
  },
  {
    slug: "shared-hosting",
    name: "Shared hosting",
    summary: "A control panel and a website on a server shared with other customers.",
    icon: "SH",
  },
  {
    slug: "managed-wordpress",
    name: "Managed WordPress",
    summary: "WordPress hosting where the company runs the server and the updates.",
    icon: "WP",
  },
  {
    slug: "managed-databases",
    name: "Managed databases",
    summary: "A database the company runs for you, separate from the website files.",
    icon: "DB",
  },
];

export const hostingCategoryNames = new Set([
  "Cloud servers",
  "App and static hosting",
  "Shared hosting",
  "Managed WordPress",
  "Managed databases",
]);

export const categoryByName = (name: string) => categories.find((category) => category.name === name);
export const categoryBySlug = (slug: string) => categories.find((category) => category.slug === slug);
