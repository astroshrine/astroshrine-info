// Keeps the blog's search-engine data in step with the posts. Run after adding or changing a post:
//
//   npm run blog:seo
//
// 1. sitemap.xml: lists the blog page and every post on it (newest first, with its date), each with hreflang links
//    to its translations. Other entries in the sitemap are left as they are.
// 2. hreflang links in the head of blog/index.html and of each post: English is the page on www.astroshrine.in; each
//    language the post is translated into (blog/i18n/<slug>.<code>.json) is the same post on the web app,
//    app.astroshrine.in/<code>/blog/<slug>, where it is a page of its own. The web app's pages link back the same way,
//    so search engines show each reader the post in their language.
// Running it twice changes nothing.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BLOG = join(ROOT, "blog");
const SITE = "https://www.astroshrine.in";
const APP = "https://app.astroshrine.in";
const LANGS = ["hi", "bn", "mr", "gu", "pa", "or", "as", "ta", "te", "kn", "ml"]; // besides English
const START = "<!-- hreflang (npm run blog:seo) -->";
const END = "<!-- /hreflang -->";

const read = f => readFileSync(f, "utf8");
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const eolOf = s => (s.includes("\r\n") ? "\r\n" : "\n");

// the posts, in the order the blog lists them (oldest first in the file), with dates and translations
const index = read(join(BLOG, "index.html"));
const slugs = [...new Set([...index.matchAll(/<article class="b-card">\s*<a href="\/blog\/([a-z0-9-]+)"/g)].map(m => m[1]))]
    .filter(slug => existsSync(join(BLOG, `${slug}.html`)));
const posts = slugs.map((slug, order) => {
    const html = read(join(BLOG, `${slug}.html`));
    const date = (html.match(/<meta property="article:published_time" content="([^"]+)"/) || [])[1] || "";
    const modified = (html.match(/"dateModified"\s*:\s*"([^"]+)"/) || [])[1] || date;
    const translations = LANGS.filter(l => existsSync(join(BLOG, "i18n", `${slug}.${l}.json`)));
    return { slug, order, date, modified, translations };
}).sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.order - a.order);

const postLinks = p => [
    ["en", `${SITE}/blog/${p.slug}`],
    ...p.translations.map(l => [l, `${APP}/${l}/blog/${p.slug}`]),
    ["x-default", `${SITE}/blog/${p.slug}`],
];
const indexLinks = [["en", `${SITE}/blog`], ...LANGS.map(l => [l, `${APP}/${l}/blog`]), ["x-default", `${SITE}/blog`]];

// ---------- hreflang links in the pages ----------
function setHreflang(file, links) {
    let html = read(file);
    const eol = eolOf(html);
    html = html.replace(new RegExp(`[ \\t]*${esc(START)}[\\s\\S]*?${esc(END)}\\r?\\n`), "");
    if (links.length > 2) {
        const block = ["    " + START, ...links.map(([l, href]) => `    <link rel="alternate" hreflang="${l}" href="${href}">`), "    " + END].join(eol) + eol;
        html = html.replace(/(<link rel="canonical"[^>]*>\r?\n)/, `$1${block}`);
    }
    writeFileSync(file, html);
}
setHreflang(join(BLOG, "index.html"), indexLinks);
for (const p of posts) setHreflang(join(BLOG, `${p.slug}.html`), postLinks(p));

// ---------- sitemap.xml ----------
const sitemapFile = join(ROOT, "sitemap.xml");
let sitemap = read(sitemapFile);
const eol = eolOf(sitemap);
if (!sitemap.includes("xmlns:xhtml="))
    sitemap = sitemap.replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"');
// drop the blog's old entries; the rest of the site stays
sitemap = sitemap.replace(/[ \t]*<url>\s*<loc>https:\/\/www\.astroshrine\.in\/blog(?:\/[^<]*)?<\/loc>[\s\S]*?<\/url>\r?\n/g, "");
const entry = (loc, lastmod, priority, links) => [
    "  <url>",
    `    <loc>${loc}</loc>`,
    ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
    `    <priority>${priority}</priority>`,
    ...(links.length > 2 ? links.map(([l, href]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${href}"/>`) : []),
    "  </url>",
].join(eol);
const newest = posts.map(p => p.modified || p.date).filter(Boolean).sort().at(-1) || "";
const blogEntries = [
    entry(`${SITE}/blog`, newest, "0.8", indexLinks),
    ...posts.map(p => entry(`${SITE}/blog/${p.slug}`, p.modified || p.date, "0.7", postLinks(p))),
].join(eol);
sitemap = sitemap.replace(/<\/urlset>/, `${blogEntries}${eol}</urlset>`);
writeFileSync(sitemapFile, sitemap);

const translated = posts.filter(p => p.translations.length).length;
console.log(`Blog SEO: ${posts.length} posts in sitemap.xml; hreflang links on the blog page and ${translated} translated posts.`);
