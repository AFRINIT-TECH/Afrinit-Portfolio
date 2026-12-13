import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  SITE_URL,
  buildStructuredData,
  getAllSeoEntries,
  getIndexablePaths,
  getRouteMetadata,
} from "../src/lib/seo.js";
import { SERVICES_CATALOG } from "../src/content/services.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const entries = getAllSeoEntries(SITE_URL);
const titles = new Set();
const descriptions = new Set();

const homeMeta = getRouteMetadata("home", null, SITE_URL);
assert.equal(
  homeMeta.title,
  "Software Development Company in Kisumu, Kenya | AZZMAR",
  "Homepage SEO title must match required specification"
);
assert.equal(
  homeMeta.description,
  "Looking for reliable software developers in Kisumu, Kenya? We build custom software, professional websites, web applications and digital solutions that help businesses grow.",
  "Homepage meta description must match required specification"
);

const forbiddenFabrications = [
  "telephone",
  "streetAddress",
  "openingHours",
  "aggregateRating",
  "reviewRating",
];

for (const entry of entries) {
  assert.ok(entry.title && entry.title.length >= 15, `Missing/short title for ${entry.routeKey}`);
  assert.ok(
    entry.description && entry.description.length >= 30,
    `Missing/short description for ${entry.routeKey}`
  );
  assert.ok(!titles.has(entry.title), `Duplicate title detected: ${entry.title}`);
  assert.ok(
    !descriptions.has(entry.description),
    `Duplicate description detected: ${entry.description}`
  );
  titles.add(entry.title);
  descriptions.add(entry.description);

  if (entry.routeKey === "admin") {
    assert.equal(entry.robots, "noindex, nofollow", "/admin must be noindex, nofollow");
  } else if (entry.routeKey === "not-found") {
    assert.equal(entry.robots, "noindex, follow", "404 must be noindex, follow");
    assert.equal(entry.canonicalUrl, null, "404 must not emit a canonical URL");
  } else {
    assert.equal(entry.robots, "index, follow", `${entry.path} must be index, follow`);
    assert.ok(
      entry.canonicalUrl?.startsWith("https://"),
      `${entry.path} canonical URL must use HTTPS`
    );

    const jsonLd = buildStructuredData(entry.routeKey, entry.serviceSlug, SITE_URL);
    assert.ok(jsonLd && jsonLd["@context"] === "https://schema.org", `Invalid JSON-LD context for ${entry.path}`);
    assert.ok(Array.isArray(jsonLd["@graph"]) && jsonLd["@graph"].length >= 2, `Missing JSON-LD @graph for ${entry.path}`);
    const serialized = JSON.stringify(jsonLd);
    for (const forbidden of forbiddenFabrications) {
      assert.ok(
        !serialized.includes(`"${forbidden}"`),
        `Forbidden fabricated JSON-LD field "${forbidden}" found on ${entry.path}`
      );
    }
  }
}

assert.equal(SERVICES_CATALOG.length, 7, "Expected 7 dedicated service pages");

const indexablePaths = getIndexablePaths();
assert.equal(indexablePaths.length, 17, "Expected 17 indexable canonical routes");

const robotsTxt = fs.readFileSync(path.join(rootDir, "public", "robots.txt"), "utf8");
assert.ok(robotsTxt.includes("Allow: /"), "robots.txt must allow /");
assert.ok(robotsTxt.includes("Disallow: /admin"), "robots.txt must disallow /admin");
assert.ok(robotsTxt.includes("Disallow: /api/"), "robots.txt must disallow /api/");
assert.match(robotsTxt, /Sitemap:\s+https:\/\/.+\/sitemap\.xml/, "robots.txt must include HTTPS Sitemap URL");

const sitemapXml = fs.readFileSync(path.join(rootDir, "public", "sitemap.xml"), "utf8");
for (const p of indexablePaths) {
  const expectedLoc = `<loc>${SITE_URL}${p}</loc>`;
  assert.ok(sitemapXml.includes(expectedLoc), `sitemap.xml missing ${expectedLoc}`);
}
assert.ok(!sitemapXml.includes("/admin"), "sitemap.xml must not contain /admin");
assert.ok(!sitemapXml.includes("/people"), "sitemap.xml must not contain legacy /people");
assert.ok(!sitemapXml.includes("/get-a-quote"), "sitemap.xml must not contain legacy /get-a-quote");

const distHtmlPath = path.join(rootDir, "dist", "index.html");
assert.ok(fs.existsSync(distHtmlPath), "dist/index.html must exist (run npm run build first)");
const distHtml = fs.readFileSync(distHtmlPath, "utf8");
assert.ok(distHtml.includes(`rel="canonical"`), "dist/index.html missing canonical tag");
assert.ok(distHtml.includes(`property="og:title"`), "dist/index.html missing og:title");
assert.ok(distHtml.includes(`name="twitter:card"`), "dist/index.html missing twitter:card");
assert.ok(distHtml.includes(`id="azzmar-jsonld"`), "dist/index.html missing JSON-LD script");
assert.ok(!distHtml.includes(`noindex`), "dist/index.html must not contain noindex");
assert.ok(distHtml.includes("<!-- SEO_HEAD_START -->"), "dist/index.html missing SEO_HEAD_START marker");
assert.ok(distHtml.includes("<!-- SEO_HEAD_END -->"), "dist/index.html missing SEO_HEAD_END marker");

console.log(
  `SEO verification passed: ${entries.length} route definitions, ${indexablePaths.length} indexable sitemap URLs, structured data, robots.txt, and dist/index.html validated.`
);
