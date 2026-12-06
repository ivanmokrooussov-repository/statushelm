export type FreeTier = "yes" | "trial_only" | "no" | "unknown";
export type OpenSource = "yes" | "not_stated";

export interface Service {
  id: string;
  name: string;
  category: string;
  official_url: string;
  description: string;
  free_tier: FreeTier;
  /** What the vendor's own page said the free plan, trial, or software covers. No paid prices. */
  free_note: string;
  /** How they charge, in words. No paid prices. */
  pricing_model: string;
  open_source: OpenSource;
  repo_url: string;
  date_verified: string;
  source_urls: string[];
}

export interface Category {
  slug: string;
  name: string;
  summary: string;
  icon: string;
}
