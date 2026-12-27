#!/usr/bin/env node
/**
 * Submit StatusHelm sitemap URLs to IndexNow.
 *
 * This script is documented for the site owner. Do not run it from CI or from
 * an automated deploy. IndexNow notifies participating search engines that
 * URLs were added or updated.
 *
 * Usage (after a production build, or against the live sitemap):
 *   node scripts/submit-indexnow.mjs
 *   node scripts/submit-indexnow.mjs --dry-run
 *
 * The key file must stay published at:
 *   https://status.helmhubtools.com/124490f06e19182b89a084390bee1214.txt
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const HOST = "status.helmhubtools.com";
const KEY = "124490f06e19182b89a084390bee1214";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const SITEMAP = `https://${HOST}/sitemap-0.xml`;

const dryRun = process.argv.includes("--dry-run");

function urlsFromXml(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map((match) => match[1].trim());
}

async function loadUrls() {
  const local = resolve("dist/sitemap-0.xml");
  try {
    return urlsFromXml(readFileSync(local, "utf8"));
  } catch {
    const response = await fetch(SITEMAP);
    if (!response.ok) throw new Error(`Could not read ${SITEMAP} (HTTP ${response.status}).`);
    return urlsFromXml(await response.text());
  }
}

const urlList = [...new Set(await loadUrls())].filter((url) => url.startsWith(`https://${HOST}/`));
if (urlList.length === 0) throw new Error("No StatusHelm URLs were found in the sitemap.");

const body = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

if (dryRun) {
  console.log(JSON.stringify({ dryRun: true, count: urlList.length, endpoint: ENDPOINT, keyLocation: KEY_LOCATION }, null, 2));
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});

console.log(`IndexNow responded HTTP ${response.status} for ${urlList.length} URLs.`);
if (!response.ok) {
  console.error(await response.text());
  process.exit(1);
}
