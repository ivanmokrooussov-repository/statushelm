export type FreeTier = "yes" | "trial_only" | "no" | "unknown";
export type OpenSource = "yes" | "not_stated";

/** Areas named on the vendor's own location page. `global` means they describe a worldwide network rather than a city you pick. */
export type RegionTag =
  | "europe"
  | "north-america"
  | "asia-pacific"
  | "south-america"
  | "africa"
  | "middle-east"
  | "global";

/** What a hosting provider can run, for the chooser. A database is not a place to put the website files. */
export type HostingKind = "static" | "wordpress" | "paas" | "vps" | "database";

export interface StartingPrice {
  /** Plain words, with no dollar sign. Example: "USD 4 a month". */
  summary: string;
  /** What that price buys, and any limit printed on the same page. */
  detail: string;
  source_url: string;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  official_url: string;
  description: string;
  free_tier: FreeTier;
  /** What the vendor's own page said the free plan, trial, or software covers. */
  free_note: string;
  /** How they charge, in words. A number belongs in starting_price, not here. */
  pricing_model: string;
  open_source: OpenSource;
  repo_url: string;
  date_verified: string;
  source_urls: string[];
  /** Cities or areas copied from the vendor's page. Omitted when the page did not list them. */
  regions?: string;
  region_tags?: RegionTag[];
  /** Shown only when a pricing page stated a starting price on date_verified. */
  starting_price?: StartingPrice;
  /** Jobs this provider can do. Set only on hosting providers. */
  fits?: HostingKind[];
  /**
   * The jobs where the visitor does not administer the operating system.
   * A one-click app on a server you still patch is not listed here.
   */
  managed_kinds?: HostingKind[];
}

export interface Category {
  slug: string;
  name: string;
  summary: string;
  icon: string;
}
