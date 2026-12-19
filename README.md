# StatusHelm

StatusHelm is a static website: free checks for a website's health, plus a directory of uptime, status-page, observability, and hosting services. After you build it, the site is a folder of plain files. There is no server to run and no accounts. The pages load Cloudflare Web Analytics, which sets no cookies and does not track you across sites.

The checks run in the browser. A few ask a public service (DNS-over-HTTPS, a certificate lookup, an HTTP-header lookup, or RDAP). The page names that service. If the service does not answer, the page says so.

The directory facts live in `src/data/services.ts`. Hosting providers are in `src/data/hosting.ts` and are merged into that list. If a fact was not on the vendor's page, the file says `unknown`. It does not guess, and it does not store ratings. A starting price is copied only when the official pricing page showed one, into `starting_price`, with no dollar sign in the file. Locations are copied only from the vendor's own page.

This repository is not deployed. The site is meant to be published later at [https://statushelm.pages.dev](https://statushelm.pages.dev) by uploading the `dist` folder. Nothing in this repo turns publishing on.

## Update a service

1. Open `src/data/services.ts`.
2. Find the service by its `id` (for example `uptimerobot`).
3. Change the fields. Use `unknown` when the page did not say. Do not add a rating. Add `starting_price` only when you copied a starting price from the official pricing page, and put that page in `source_urls`. Write the amount as `USD 4` or `EUR 5.49`, never with a `$` character. Leave the price out when the page did not show one.
4. Set `date_verified` to the day you checked, as `YYYY-MM-DD`.
5. Put the pages you actually opened in `source_urls`.
6. Save, then build.

`free_tier` is `yes`, `trial_only`, `no`, or `unknown`. `yes` means a free plan or a free tool you can run was on the page. `trial_only` means only a time limit or a block of trial credits was found. `no` means no free plan was found. `unknown` means the page did not say.

`open_source` is `yes` or `not_stated`. `not_stated` means the pages you checked did not say the product is open source.

`official_url` is the vendor's own site, with no query string. Do not put a tracking URL in this file.

To add a service, copy a block, give it a new `id` (lowercase letters, numbers, hyphens), and use a category name from `src/lib/categories.ts`. The build stops if the category is new or the id is repeated.

## Add an affiliate URL

Once a program approves you, the tracking URL goes only in `affiliateLinks`. `uptimerobot`, `better-stack`, `oh-dear`, and `hetrixtools` already have lines. Add a line for the next service id. Do not remove an entry that is already there, and do not copy a tracking URL into any other file.

1. Open `src/config.ts`.
2. Under `affiliateLinks`, add a line with the service id and your tracking URL:

```ts
export const affiliateLinks: Record<string, string> = {
  // uptimerobot, better-stack, oh-dear, and hetrixtools stay as they are
  "another-service": "https://example.com/your-tracking-link",
};
```

3. Build again.

The visit link for that service then uses your URL, shows a small “affiliate” label, and sets `rel="sponsored noopener"`. Services without a line keep the official URL. Alphabetical order does not change. The footer disclosure is already on every page.

## Checks that did not make it in

These were dropped because a static page could not get a real answer:

- **Certificate transparency (crt.sh).** The JSON address returned an error and did not allow the browser to read it. The certificate check uses networkcalc.com, which returns the live certificate on port 443, and the page says that is what it is.
- **A proxy for robots.txt.** Public proxies failed or timed out on the day this was built. The robots check reads text you paste. “Try to fetch” asks your browser directly and says so when the site blocks it.
- **ICMP ping, and uptime from several cities.** A browser cannot send a ping, and no free multi-city probe answered in a way this page could use. The HTTP check says when it cannot see a status code.

## The folders

- `src/pages` — the pages a visitor opens.
- `src/components` — the header, footer, directory, and visit link.
- `src/lib` — the rules: categories, guides, comparisons, and the check logic.
- `src/data/services.ts` — the monitoring facts. Hosting facts are in `src/data/hosting.ts` and merged in here.
- `src/lib/chooser.ts` — the hosting quiz. It does not store answers.
- `src/config.ts` — the site name, the public address, the contact link, and `affiliateLinks`.
- `public` — the icon, the share image, `robots.txt`, and the extra response headers.

## Build

You need Node.js 22.

```bash
npm install
npm test
npm run build
```

The finished site is the `dist` folder. Open it locally with:

```bash
npm run preview
```

`npm run dev` is only for editing on your own computer.

## Cloudflare Pages

Do not connect this repository to Git. When you are ready to publish, deploy by **Direct Upload**:

1. Install Node.js 22.
2. In this folder, run `npm install`, then `npm run build`.
3. In the Cloudflare dashboard, create or open a Pages project (the intended name is `statushelm`).
4. Upload the **contents** of the `dist` folder (Direct Upload).
5. Leave environment variables empty. The site does not use any.
6. Cloudflare Web Analytics is already in `src/layouts/Base.astro`. Do not add a second analytics snippet.

There is no build command and no output-directory setting on Cloudflare’s side when you use Direct Upload. The output directory on your computer is `dist`.

If you later connect the Git repository instead of uploading by hand, the settings are:

- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: 22 (also recorded in `.node-version`)

The public address is set in two places. If you use a different domain, change both, then build and upload again:

- `site` in `astro.config.mjs`
- `siteUrl` in `src/config.ts`

Contact already points at `https://mokrooussov.gumroad.com`. Change `contactUrl` in `src/config.ts` if that address changes.
