// Splits the blog list into pages of 48 posts, newest first: /blog, /blog/page/2, /blog/page/3 ...
// blog/index.html stays the one list of all posts that editors and the other tools change; the visitor gets these light
// pages instead of its 3,000 cards. The server (tools/server.mjs) writes them each time it starts, so nothing has to be
// run after a new post and blog/page/ is not in git. To look at them without the server: node tools/make-blog-pages.mjs
//
// Posts in English and Hindi are in the main pages. Posts written in another language (Kannada, Gujarati ...) have pages
// of their own, /blog/page/kn/1 ..., and blog-index.js puts the first of them on top when that language is chosen.

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BLOG = join(ROOT, "blog"), OUT = join(BLOG, "page");
const SITE = "https://www.astroshrine.in";
const PER_PAGE = 48;

const SCRIPTS = [["kn", /[\u0C80-\u0CFF]/g], ["gu", /[\u0A80-\u0AFF]/g], ["pa", /[\u0A00-\u0A7F]/g],
    ["or", /[\u0B00-\u0B7F]/g], ["ta", /[\u0B80-\u0BFF]/g], ["te", /[\u0C00-\u0C7F]/g], ["ml", /[\u0D00-\u0D7F]/g],
    ["bn", /[\u0980-\u09FF]/g], ["hi", /[\u0900-\u097F]/g], ["en", /[A-Za-z]/g]];
/** The language a title is written in, by its script (the same rules as blog-index.js). */
const langOf = title => {
    let best = "en", most = 0;
    for (const [code, re] of SCRIPTS) {
        const n = (title.match(re) || []).length;
        if (n > most) { best = code; most = n; }
    }
    if (best === "hi" && /ळ|आणि|आहे|च्या|मध्ये|साठी|नाही|कसे|काय /.test(title)) return "mr";
    if (best === "bn" && /[\u09F0\u09F1]/.test(title)) return "as";
    return best;
};
const NAMES = { mr: "मराठी", gu: "ગુજરાતી", bn: "বাংলা", as: "অসমীয়া", pa: "ਪੰਜਾਬੀ", or: "ଓଡ଼ିଆ", ta: "தமிழ்", te: "తెలుగు", kn: "ಕನ್ನಡ", ml: "മലയാളം" };

export function makeBlogPages() {
    const src = readFileSync(join(BLOG, "index.html"), "utf8").replace(/\r\n/g, "\n");
    const gridAt = src.indexOf('<section class="b-grid">');
    const from = gridAt + '<section class="b-grid">'.length, to = src.lastIndexOf("</section>"); // the last one: a comment in the list names the tag too
    const tail = src.slice(to + "</section>".length).replace(/\n\s*<script>\(g => g && g\.append[^\n]*<\/script>/, "");
    if (gridAt < 0 || to < 0 || tail.includes("g.append(")) throw new Error("blog/index.html: list of posts not found");

    const top = src.slice(0, gridAt);
    const pinned = new Set([...top.matchAll(/<article class="b-pin">[\s\S]*?<h2><a href="([^"]+)"/g)].map(m => m[1]));
    const cards = [...src.slice(from, to).matchAll(/<article class="b-card"[^>]*>[\s\S]*?<\/article>/g)].map(([html]) => {
        const [, href, title] = html.match(/<h2><a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/) ?? [];
        if (!href) throw new Error(`blog/index.html: a card has no title link: ${html.slice(0, 200)}`);
        const lang = html.match(/^<article[^>]*data-lang="(\w+)"/)?.[1] ?? langOf(title.replace(/<[^>]+>/g, ""));
        return { href, lang, html: html.includes("data-lang=") ? html : html.replace('class="b-card"', `class="b-card" data-lang="${lang}"`) };
    }).reverse();

    // the blog page's translations, cut down to what each page shows
    const dicts = Object.fromEntries(readdirSync(join(BLOG, "i18n")).map(f => f.match(/^index\.(\w+)\.json$/)).filter(Boolean)
        .map(([f, code]) => [code, JSON.parse(readFileSync(join(BLOG, "i18n", f), "utf8"))]));
    const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    const norm = s => s.replace(/\s+/g, " ").trim();
    const known = [...new Set(Object.values(dicts).flatMap(Object.keys))];

    rmSync(OUT, { recursive: true, force: true });
    const sets = [["", cards.filter(c => (c.lang === "en" || c.lang === "hi") && !pinned.has(c.href))],
        ...Object.keys(NAMES).map(l => [l, cards.filter(c => c.lang === l && !pinned.has(c.href))]).filter(([, list]) => list.length)];
    const langs = sets.slice(1).map(([l]) => l);
    let made = 0;
    for (const [lang, list] of sets) {
        const last = Math.ceil(list.length / PER_PAGE);
        const url = n => lang ? `/blog/page/${lang}/${n}` : n === 1 ? "/blog" : `/blog/page/${n}`;
        mkdirSync(join(OUT, lang), { recursive: true });
        for (let n = 1; n <= last; n++) {
            const front = n === 1 && !lang;
            const near = [...Array(last)].map((_, i) => i + 1).filter(i => i === 1 || i === last || Math.abs(i - n) <= 2 || i % 10 === 0);
            const numbers = near.map((i, k) => `${k && i - near[k - 1] > 1 ? "<span>…</span>" : ""}<a href="${url(i)}"${i === n ? ' aria-current="page"' : ""}>${i}</a>`).join("");
            const nav = `<nav class="b-pages notranslate" translate="no" data-no-i18n aria-label="Pages of the blog">
      ${n > 1 ? `<a class="b-step" href="${url(n - 1)}" rel="prev" aria-label="Newer posts">&larr;</a>` : ""}${numbers}${n < last ? `<a class="b-step" href="${url(n + 1)}" rel="next" aria-label="Older posts">&rarr;</a>` : ""}
      <p class="b-langs">${lang ? '<a href="/blog">English, हिन्दी</a>' : ""}${langs.filter(l => l !== lang).map(l => `<a href="/blog/page/${l}/1" lang="${l}">${NAMES[l]}</a>`).join("")}</p>
    </nav>`;
            let head = top;
            if (!front) {
                const name = `${lang ? `${NAMES[lang]}, ` : ""}page ${n}`;
                head = head.replace(/<title>([^<]*)<\/title>/, `<title>AstroShrine Blog, ${name}</title>`)
                    .replace(/(<meta name="description" content=")[^"]*/, `$1AstroShrine Blog, ${name} of ${last}: guides on astrology, festivals, temples, mantras and puja.`)
                    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${SITE}${url(n)}`)
                    .replace(/\s*<!-- hreflang[\s\S]*?<!-- \/hreflang -->/, "")
                    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${SITE}${url(n)}`)
                    .replace(/(<meta property="og:title" content=")[^"]*/, `$1AstroShrine Blog, ${name}`)
                    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")
                    .replace(/\s*<!-- pinned posts[\s\S]*?-->/, "").replace(/\s*<section class="b-pins"[\s\S]*?<\/section>/, "").replace(/\s*<aside class="b-top"[\s\S]*?<\/aside>/, "")
                    .replace('<div class="b-layout">', '<div class="b-layout b-layout--list">')
                    .replace(/<h1>[^<]*<\/h1>\s*<p>[^<]*<\/p>/, `<h1>AstroShrine Blog</h1>\n <p class="b-where">${lang ? `<span lang="${lang}">${NAMES[lang]}</span> &middot; ` : ""}Page ${n} of ${last}</p>`);
                if (head.includes("b-pins") || head.includes("b-top-h")) throw new Error("blog/index.html: slider or most-read box not found");
            }
            const name = `${lang ? `${lang}/` : ""}${n}`;
            const html = `${head.replace("<body", `<body data-blog-page="${name}" data-blog-langs="${langs.join(" ")}"`)
                .replace('<p class="b-count" hidden></p>', `<p class="b-count">${cards.length.toLocaleString("en-IN")} articles</p>`)}<section class="b-grid">
    ${list.slice((n - 1) * PER_PAGE, n * PER_PAGE).map(c => c.html).join("\n    ")}
  </section>
    ${nav}${tail}`;
            writeFileSync(join(OUT, `${name}.html`), html);
            const flat = norm(html);
            const here = known.filter(k => flat.includes(k) || flat.includes(esc(k)));
            for (const [code, d] of Object.entries(dicts)) {
                const part = Object.fromEntries(here.filter(k => d[k]).map(k => [k, d[k]]));
                writeFileSync(join(OUT, `${name}.${code}.json`), JSON.stringify(part));
            }
            made++;
        }
    }
    return { pages: made, posts: cards.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const t = Date.now(), r = makeBlogPages();
    console.log(`Blog: ${r.posts} posts on ${r.pages} pages in blog/page/ (${Date.now() - t} ms)`);
}
