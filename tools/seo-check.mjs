// Crawl and indexing check for www.astroshrine.in, from the files in this repo (no network):
//
//   npm run seo:check
//
// For every www URL in sitemap.xml: the page exists, is not redirected away (serve.json), has no noindex, has a
// title, and its canonical is the same URL. Then every sitemap page that no other page links to (an orphan, which
// Google finds only through the sitemap). Exits 1 when a sitemap URL is broken, so it can run before a deploy.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.astroshrine.in";
const SKIP_DIRS = new Set(["node_modules", "webapp", "docs", ".git", ".claude", "tools", "i18n"]);

const fileOf = path => {
    const p = decodeURIComponent(path).replace(/\/+$/, "") || "/";
    if (p === "/") return "index.html";
    for (const f of [`${p.slice(1)}.html`, `${p.slice(1)}/index.html`]) if (existsSync(join(ROOT, f))) return f;
    return null;
};
const redirects = new Set(JSON.parse(readFileSync(join(ROOT, "serve.json"), "utf8")).redirects.map(r => r.source.replace(/\/+$/, "") || "/"));
const urls = [...readFileSync(join(ROOT, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).filter(u => u.startsWith(SITE));

// every internal link on every page, as a path
const pages = [];
(function walk(dir) {
    for (const name of readdirSync(dir)) {
        if (name.startsWith(".")) continue;
        const full = join(dir, name);
        if (statSync(full).isDirectory()) { if (!SKIP_DIRS.has(name)) walk(full); }
        else if (name.endsWith(".html")) pages.push(relative(ROOT, full));
    }
})(ROOT);
const inbound = new Map();
for (const f of pages) {
    const html = readFileSync(join(ROOT, f), "utf8");
    const self = "/" + f.replace(/(^|\/)index\.html$/, "").replace(/\.html$/, "");
    for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"#?]+)/g)) {
        const path = href.startsWith(SITE) ? href.slice(SITE.length) : href;
        if (!path.startsWith("/")) continue;
        const key = path.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
        if (key !== self.replace(/\/+$/, "") || "/") inbound.set(key, (inbound.get(key) || 0) + 1);
    }
}

const broken = [], orphans = [];
for (const url of urls) {
    const path = url.slice(SITE.length) || "/";
    const key = path.replace(/\/+$/, "") || "/";
    const file = fileOf(path);
    const problem = !file ? "no page"
        : redirects.has(key) ? "redirected in serve.json"
        : (() => {
            const html = readFileSync(join(ROOT, file), "utf8");
            if (/<meta name="robots" content="[^"]*noindex/i.test(html)) return "noindex";
            if (!/<title>[^<]+<\/title>/.test(html)) return "no title";
            const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
            if (!canon) return "no canonical";
            if (canon.replace(/\/+$/, "") !== url.replace(/\/+$/, "")) return `canonical is ${canon}`;
            return "";
        })();
    if (problem) broken.push(`${url}: ${problem}`);
    else if (key !== "/" && !inbound.get(key)) orphans.push(url);
}

console.log(`Sitemap: ${urls.length} www URLs checked.`);
console.log(broken.length ? `\nNot indexable (${broken.length}):\n- ${broken.join("\n- ")}` : "Every sitemap URL is a live, indexable page with its own canonical.");
if (orphans.length) console.log(`\nNo internal link points here (${orphans.length}), so Google finds them only through the sitemap:\n- ${orphans.join("\n- ")}`);
process.exitCode = broken.length ? 1 : 0;
