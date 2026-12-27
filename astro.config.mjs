import { copyFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { lastmodForPath } from "./src/lib/sitemapLastmod.ts";

// Public site URL. Keep this in sync with siteUrl in src/config.ts.
export default defineConfig({
  site: "https://status.helmhubtools.com",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [
    sitemap({
      filter(page) {
        return !new URL(page).pathname.startsWith("/embed/");
      },
      serialize(item) {
        const path = new URL(item.url).pathname;
        item.lastmod = lastmodForPath(path);
        return item;
      },
    }),
    {
      name: "sitemap-xml-alias",
      hooks: {
        "astro:build:done": ({ dir }) => {
          const folder = dir.pathname;
          copyFileSync(`${folder}sitemap-index.xml`, `${folder}sitemap.xml`);
        },
      },
    },
  ],
});
