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
// 3. "Related posts" at the end of each post: up to 4 posts that share its tags (tools/blog-topics.json), topped up
//    from the titles for posts with no topic, with their translations, so readers and search engines move from post to post.
// 4. Structured data (JSON-LD) in each post: breadcrumbs, and the post's FAQ section as an FAQPage. And a robots tag,
//    max-image-preview:large, so Google may show the post's picture large in Discover and its results.
// 5. Redirects for removed posts (blog/redirects.json) in serve.json, so old links reach the post that replaced them.
// 6. Warns about titles and descriptions too long for Google's results, and posts without a topic.
// 7. A "main guide" link in each Hindi and English post to the main page of its topic (tools/keyword-map.json), and
//    the click tracking script (track.js) on every post.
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

// each language's script (Unicode block); a translation counts only when most of its letters are in it
const SCRIPT = { hi: [0x900, 0x97f], mr: [0x900, 0x97f], bn: [0x980, 0x9ff], as: [0x980, 0x9ff], pa: [0xa00, 0xa7f], gu: [0xa80, 0xaff],
    or: [0xb00, 0xb7f], ta: [0xb80, 0xbff], te: [0xc00, 0xc7f], kn: [0xc80, 0xcff], ml: [0xd00, 0xd7f] };
const skipped = [];
function inScript(l, json) {
    let text = "";
    try { text = Object.values(JSON.parse(json)).join(" ").replace(/<[^>]*>/g, " "); } catch { return false; }
    const letters = [...text].filter(c => /\p{L}/u.test(c));
    const [lo, hi] = SCRIPT[l];
    const ok = letters.filter(c => c.codePointAt(0) >= lo && c.codePointAt(0) <= hi).length > letters.length / 2;
    if (!ok) skipped.push(l);
    return ok;
}

// the posts, in the order the blog lists them (oldest first in the file), with dates and translations
const index = read(join(BLOG, "index.html"));
const slugs = [...new Set([...index.matchAll(/<article class="b-card">\s*<a href="\/blog\/([a-z0-9-]+)"/g)].map(m => m[1]))]
    .filter(slug => existsSync(join(BLOG, `${slug}.html`)));
const posts = slugs.map((slug, order) => {
    const html = read(join(BLOG, `${slug}.html`));
    const date = (html.match(/<meta property="article:published_time" content="([^"]+)"/) || [])[1] || "";
    const modified = (html.match(/"dateModified"\s*:\s*"([^"]+)"/) || [])[1] || date;
    // the language the post is written in (<html lang>): most are English, some are written in Hindi
    const lang = (html.match(/<html lang="([a-z]{2})"/) || [])[1] || "en";
    // a translation into the post's own language would be a copy of this page, so it is left out of the links
    // and a translation file that is not in its language's script (an untranslated copy, or another language) is left
    // out too, so search engines are never told a page is in a language it is not
    const translations = LANGS.filter(l => l !== lang && existsSync(join(BLOG, "i18n", `${slug}.${l}.json`))
        && inScript(l, read(join(BLOG, "i18n", `${slug}.${l}.json`))));
    // a thin post kept out of search (robots noindex) until it is rewritten: not in the sitemap, hreflang or related lists
    const noindex = /<meta name="robots" content="[^"]*noindex/i.test(html);
    return { slug, order, date, modified, translations, lang, noindex };
}).sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.order - a.order);

const postLinks = p => [
    [p.lang, `${SITE}/blog/${p.slug}`],
    ...p.translations.filter(l => !p.stale.includes(l)).map(l => [l, `${APP}/${l}/blog/${p.slug}`]),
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

// ---------- helpers for page text ----------
const norm = s => s.replace(/\s+/g, " ").trim();
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rarr: "→", larr: "←", mdash: "—", ndash: "–", hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“" };
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENT[e] ?? m);
const text = s => norm(decode(s.replace(/<[^>]+>/g, " ")));
// HTML the way the browser's innerHTML writes it (the form the translation files use as keys): entities decoded
// except &, < and >
const asBrowser = s => decode(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const innerAsBrowser = s => s.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, txt) => tag || asBrowser(txt));
const readJson = f => JSON.parse(read(f));
function writeJsonLike(file, data) {
    const raw = read(file);
    const line = raw.split(/\r?\n/)[1] || "";
    const indent = line.length - line.trimStart().length || 1;
    const out = JSON.stringify(data, null, indent) + "\n";
    writeFileSync(file, eolOf(raw) === "\r\n" ? out.replace(/\n/g, "\r\n") : out);
}

// ---------- translations of an older version of the post ----------
// When a post is rewritten, its translation files still hold the old text, so its pages in other languages show the
// article as written. The web app sends those pages here (its src/content/blog/translations.json), so they get no
// hreflang links: a translation counts only when it has at least half of the article's paragraphs, headings and lists.
const stale = [];
for (const p of posts) {
    const article = (read(join(BLOG, `${p.slug}.html`)).match(/<article[^>]*>([\s\S]*?)<\/article>/) || [, ""])[1];
    const blocks = article.split(/(?=<(?:p|li|h\d|td|th)\b)/).map(text).filter(b => b.length > 25);
    p.stale = p.translations.filter(l => {
        const has = new Set(Object.keys(readJson(join(BLOG, "i18n", `${p.slug}.${l}.json`))).map(text));
        return blocks.filter(b => has.has(b)).length < blocks.length / 2;
    });
    if (p.stale.length) stale.push(`${p.slug} (${p.stale.join(", ")})`);
}
setHreflang(join(BLOG, "index.html"), indexLinks);
for (const p of posts) setHreflang(join(BLOG, `${p.slug}.html`), p.noindex ? [] : postLinks(p));

// ---------- related posts at the end of each post ----------
// Links each post to up to 4 others that share a tag with it (tools/blog-topics.json). Posts sharing more tags come
// first, and a tag on few posts (sade-sati) counts for more than one on many (planets); among equals, the posts
// closest in date, so the links spread over the whole blog. The links use the card titles of the blog page, and the
// heading is in the post's own language. A translated post links only to translated posts, whose titles are in
// blog/i18n/index.<code>.json, so its list shows in every language. Posts that already end with their own
// "More from the AstroShrine blog" list are left alone. A post with no topic, or with fewer than 3 topic matches, is
// topped up to 3 or 4 with the posts whose titles are most alike (see titleMatches), so every post links to others.
const TOPICS = readJson(join(ROOT, "tools", "blog-topics.json"));
const RSTART = "<!-- related (npm run blog:seo) -->";
const REND = "<!-- /related -->";
const RELATED = {
    en: "Related posts", hi: "ये लेख भी पढ़ें", bn: "এই লেখাগুলিও পড়ুন", mr: "हे लेखही वाचा", gu: "આ લેખો પણ વાંચો",
    pa: "ਇਹ ਲੇਖ ਵੀ ਪੜ੍ਹੋ", or: "ଏହି ଲେଖାଗୁଡ଼ିକ ମଧ୍ୟ ପଢ଼ନ୍ତୁ", as: "এই লেখাসমূহো পঢ়ক", ta: "இவற்றையும் படியுங்கள்",
    te: "ఇవి కూడా చదవండి", kn: "ಇವುಗಳನ್ನೂ ಓದಿ", ml: "ഇവയും വായിക്കുക",
};
const cardLink = Object.fromEntries([...index.matchAll(/<h2>(<a href="\/blog\/([a-z0-9-]+)">[\s\S]*?<\/a>)<\/h2>/g)].map(m => [m[2], innerAsBrowser(m[1])]));
const indexI18n = Object.fromEntries(LANGS.map(l => [l, existsSync(join(BLOG, "i18n", `index.${l}.json`)) ? readJson(join(BLOG, "i18n", `index.${l}.json`)) : {}]));
const noTopic = [];
let linked = 0;
const tagCount = {};
for (const p of posts) for (const t of TOPICS[p.slug] || []) tagCount[t] = (tagCount[t] || 0) + 1;
const weight = t => Math.log(1 + posts.length / tagCount[t]);
const day = d => Date.parse(d) || 0;
// Fallback for posts with no topic, or fewer than 3 topic matches: the posts whose card titles share the most words
// (Latin words of 4+ letters, minus a few common ones), then the posts with the same first word, then the closest in date.
const COMMON = new Set(["what", "that", "this", "with", "your", "from", "does", "have", "about", "when", "which", "they", "their", "will", "best", "into", "should", "there", "where", "make", "need"]);
const titleOf = slug => text(cardLink[slug] || "").toLowerCase();
const wordsOf = slug => new Set((titleOf(slug).match(/[a-z]{4,}/g) || []).filter(w => !COMMON.has(w)));
const startOf = slug => (titleOf(slug).match(/^[a-z]+/) || [""])[0];
const WORDS = Object.fromEntries(posts.map(q => [q.slug, wordsOf(q.slug)]));
const titleMatches = (p, pool) => pool
    .map(q => ({ q, shared: [...WORDS[p.slug]].filter(w => WORDS[q.slug].has(w)).length, same: startOf(q.slug) !== "" && startOf(q.slug) === startOf(p.slug) ? 1 : 0 }))
    .sort((a, b) => b.shared - a.shared || b.same - a.same || Math.abs(day(a.q.date) - day(p.date)) - Math.abs(day(b.q.date) - day(p.date)) || (a.q.slug < b.q.slug ? -1 : 1))
    .map(r => r.q);
for (const p of posts) {
    const file = join(BLOG, `${p.slug}.html`);
    const eol = eolOf(read(file));
    let html = read(file).replace(new RegExp(`[ \\t]*${esc(RSTART)}[\\s\\S]*?${esc(REND)}\\r?\\n`), "");
    const mine = TOPICS[p.slug];
    if (!mine) noTopic.push(p.slug);
    const anyLang = posts.filter(q => q.slug !== p.slug && !q.noindex && cardLink[q.slug] && (!p.translations.length || q.translations.length));
    // a reader of a Tamil post gets Tamil links: posts in the post's own language, others only if there are too few
    const sameLang = anyLang.filter(q => q.lang === p.lang);
    const pool = sameLang.length >= 3 ? sameLang : anyLang;
    const skip = html.includes("More from the AstroShrine blog");
    let related = !mine || skip ? [] : pool
        .map(q => ({ q, shared: Math.round((TOPICS[q.slug] || []).filter(t => mine.includes(t)).reduce((s, t) => s + weight(t), 0) * 1e6) }))
        .filter(r => r.shared > 0)
        .sort((a, b) => b.shared - a.shared || Math.abs(day(a.q.date) - day(p.date)) - Math.abs(day(b.q.date) - day(p.date)))
        .slice(0, 4)
        .map(r => r.q);
    if (!skip && related.length < 3) {
        const have = new Set(related.map(q => q.slug));
        related = [...related, ...titleMatches(p, pool).filter(q => !have.has(q.slug))].slice(0, 4);
    }
    if (related.length) {
        const head = RELATED[p.lang] || RELATED.en;
        const block = [`  ${RSTART}`, `  <section class="b-related">`, `    <h2>${head}</h2>`, `    <ul>`,
            ...related.map(q => `      <li>${cardLink[q.slug]}</li>`), `    </ul>`, `  </section>`, `  ${REND}`].join(eol) + eol;
        html = html.replace(/([ \t]*)<\/article>/, `${block}$1</article>`);
        linked++;
        for (const l of p.translations) {
            const f = join(BLOG, "i18n", `${p.slug}.${l}.json`);
            const d = readJson(f);
            const next = { ...d, [head]: RELATED[l] };
            if (head !== RELATED.en) delete next[RELATED.en]; // the heading used to be English on every post
            for (const q of related) if (indexI18n[l][norm(cardLink[q.slug])]) next[norm(cardLink[q.slug])] = indexI18n[l][norm(cardLink[q.slug])];
            if (JSON.stringify(next) !== JSON.stringify(d)) writeJsonLike(f, next);
        }
    }
    writeFileSync(file, html);
}

// ---------- main page of the post's topic (tools/keyword-map.json) ----------
// Each main keyword has one main page; every Hindi and English post on that topic links to it, so Google sees which
// page to rank for the keyword instead of a dozen posts competing for it. The line sits above "Related posts".
// An English post's Hindi translation file gets the Hindi line.
const HSTART = "<!-- main page (npm run blog:seo) -->";
const HEND = "<!-- /main page -->";
const HUBS = readJson(join(ROOT, "tools", "keyword-map.json")).hubs;
const HUB_HEAD = { hi: "इस विषय की पूरी जानकारी:", en: "Main guide on this topic:" };
const hubOf = tags => HUBS.find(h => tags.some(t => h.strong.includes(t)))
    ?? HUBS.find(h => h.tags.includes(tags[0]))
    ?? HUBS.find(h => tags.some(t => h.tags.includes(t)));
const hubLine = (h, l) => `<b>${HUB_HEAD[l]}</b> <a href="${typeof h.page === "string" ? h.page : h.page[l]}">${h.label[l]}</a>`;
let hubbed = 0;
for (const p of posts) {
    const file = join(BLOG, `${p.slug}.html`);
    const eol = eolOf(read(file));
    let html = read(file).replace(new RegExp(`[ \\t]*${esc(HSTART)}[\\s\\S]*?${esc(HEND)}\\r?\\n`), "");
    const h = HUB_HEAD[p.lang] && hubOf(TOPICS[p.slug] || []);
    const href = h && (typeof h.page === "string" ? h.page : h.page[p.lang]);
    if (h && href !== `/blog/${p.slug}`) {
        const block = `  ${HSTART}${eol}  <p class="b-hub">${hubLine(h, p.lang)}</p>${eol}  ${HEND}${eol}`;
        html = html.includes(RSTART) ? html.replace(new RegExp(`([ \\t]*)${esc(RSTART)}`), `${block}$1${RSTART}`)
            : html.replace(/([ \t]*)<\/article>/, `${block}$1</article>`);
        hubbed++;
        if (p.lang === "en" && p.translations.includes("hi")) {
            const f = join(BLOG, "i18n", `${p.slug}.hi.json`);
            const d = readJson(f);
            if (d[hubLine(h, "en")] !== hubLine(h, "hi")) writeJsonLike(f, { ...d, [hubLine(h, "en")]: hubLine(h, "hi") });
        }
    }
    // the click tracking every other page has (track.js), so each post's buttons and links are counted too
    if (!html.includes("/track.js")) html = html.replace(/([ \t]*)<\/body>/, `$1<script src="/track.js" defer></script>${eol}$1</body>`);
    writeFileSync(file, html);
}

// ---------- structured data: breadcrumbs and FAQ ----------
// A BreadcrumbList for every post, and an FAQPage from the post's FAQ section (questions as <h3> or as a bold
// question at the start of a paragraph), unless the post's own JSON-LD already has them.
const LSTART = "<!-- structured data (npm run blog:seo) -->";
const LEND = "<!-- /structured data -->";
function faqOf(html) {
    const article = (html.match(/<article[^>]*>([\s\S]*?)<\/article>/) || [])[1] || "";
    const m = article.match(/<h2[^>]*>\s*(?:FAQs?|Frequently asked questions|अक्सर पूछे जाने वाले प्रश्न)[^<]*<\/h2>([\s\S]*?)(?=<h2[\s>]|$)/i);
    if (!m) return [];
    const out = [];
    for (const [, q, a] of m[1].matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>\s*(<(p|ul|ol)[\s>][\s\S]*?<\/\3>)/g)) {
        const question = text(q).replace(/^\d+[.)]\s*/, "");
        if (!question.includes("?")) break;
        out.push([question, text(a)]);
    }
    if (!out.length)
        for (const [, q, a] of m[1].matchAll(/<p[^>]*>\s*<strong>([\s\S]*?)<\/strong>([\s\S]*?)<\/p>/g)) {
            const question = text(q).replace(/^(?:प्रश्न|Q)\s*\d*\s*[:.]\s*/, "");
            if (question.includes("?") && text(a)) out.push([question, text(a)]);
        }
    return out.filter(([, a]) => a);
}
let faqs = 0;
for (const p of posts) {
    const file = join(BLOG, `${p.slug}.html`);
    const eol = eolOf(read(file));
    let html = read(file).replace(new RegExp(`[ \\t]*${esc(LSTART)}[\\s\\S]*?${esc(LEND)}\\r?\\n`), "");
    // Lets Google show the post's picture large: Discover shows large pictures only with this tag (Google's guide to
    // AI search). A post with a robots tag of its own (noindex) keeps it.
    if (!/<meta name="robots"/i.test(html))
        html = html.replace(/([ \t]*)(<meta name="viewport"[^>]*>)(\r?\n)/, `$1$2$3$1<meta name="robots" content="max-image-preview:large">$3`);
    const has = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]).join(" ");
    const url = `${SITE}/blog/${p.slug}`;
    const graph = [];
    if (!/"BreadcrumbList"/.test(has))
        graph.push({
            "@type": "BreadcrumbList",
            itemListElement: [["AstroShrine", `${SITE}/`], ["Blog", `${SITE}/blog`], [text((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, p.slug])[1]), url]]
                .map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
        });
    const faq = /"FAQPage"/.test(has) ? [] : faqOf(html);
    if (faq.length >= 2) {
        faqs++;
        graph.push({
            "@type": "FAQPage",
            "@id": `${url}#faq`,
            mainEntity: faq.map(([name, answer]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text: answer } })),
        });
    }
    if (graph.length) {
        const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
        html = html.replace(/([ \t]*)<\/head>/, `    ${LSTART}${eol}    <script type="application/ld+json">${json}</script>${eol}    ${LEND}${eol}$1</head>`);
    }
    writeFileSync(file, html);
}

// ---------- redirects for removed posts ----------
// blog/redirects.json maps a removed post to the post that replaces it. Each becomes a permanent (301) redirect in
// serve.json, so old links and search results land on the post that stays. A chain (a -> b, then b removed -> c)
// goes straight to the end. "" sends the post to the blog page (posts removed with no replacement). A full
// https:// address sends it to another site, such as the same post on futureforyou.co.
const redirectWarnings = [];
{
    const file = join(BLOG, "redirects.json");
    const map = existsSync(file) ? Object.fromEntries(Object.entries(readJson(file)).filter(([k]) => !k.startsWith("_"))) : {};
    const finalOf = slug => {
        const seen = new Set();
        while (slug in map && !seen.has(slug)) { seen.add(slug); slug = map[slug]; }
        return slug;
    };
    const redirects = Object.keys(map).sort().map(from => {
        const to = finalOf(from);
        const external = /^https:\/\//.test(to);
        if (to && !external && !existsSync(join(BLOG, `${to}.html`))) redirectWarnings.push(`blog/redirects.json: ${from} goes to ${to}, which is not a post`);
        if (existsSync(join(BLOG, `${from}.html`))) redirectWarnings.push(`blog/redirects.json: ${from} is still a post; remove it or its redirect`);
        return { source: `/blog/${from}`, destination: external ? to : to ? `/blog/${to}` : "/blog", type: 301 };
    });
    const serveFile = join(ROOT, "serve.json");
    const raw = read(serveFile);
    const serve = JSON.parse(raw);
    const blogRedirect = r => /^\/blog\/[a-z0-9-]+$/.test(r.source) && (/^\/blog(\/[a-z0-9-]+)?$/.test(r.destination) || /^https:\/\//.test(r.destination));
    serve.redirects = [...(serve.redirects || []).filter(r => !blogRedirect(r)), ...redirects];
    const out = JSON.stringify(serve, null, 2) + "\n";
    writeFileSync(serveFile, eolOf(raw) === "\r\n" ? out.replace(/\n/g, "\r\n") : out);
}

// Translations of links to posts that are gone (a related post that was removed) are dropped from the
// translation files, unless the page still has that link.
{
    const live = new Set(posts.map(p => p.slug));
    for (const p of posts) {
        const page = read(join(BLOG, `${p.slug}.html`));
        for (const l of p.translations) {
            const f = join(BLOG, "i18n", `${p.slug}.${l}.json`);
            const d = readJson(f);
            const keep = Object.fromEntries(Object.entries(d).filter(([k]) => {
                const m = k.match(/^<a href="\/blog\/([a-z0-9-]+)">[^<]*<\/a>$/);
                return !m || live.has(m[1]) || page.includes(`href="/blog/${m[1]}"`);
            }));
            if (Object.keys(keep).length !== Object.keys(d).length) writeJsonLike(f, keep);
        }
    }
}

// ---------- checks for search results ----------
// Google shows about 60 characters of a title and 160 of a description; longer ones are cut off.
const warnings = [];
for (const p of posts) {
    const html = read(join(BLOG, `${p.slug}.html`));
    const title = decode((html.match(/<title>([\s\S]*?)<\/title>/) || [, ""])[1]);
    const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [, ""])[1]);
    if (title.length > 75) warnings.push(`${p.slug}: title is ${title.length} characters (keep the keywords in the first 60)`);
    if (desc.length > 160) warnings.push(`${p.slug}: description is ${desc.length} characters (160 at most)`);
    if (!desc) warnings.push(`${p.slug}: no meta description`);
}
for (const s of stale) warnings.push(`${s}: the translations are of an older version of the post; translate it again to get its hreflang links back`);
for (const slug of noTopic) warnings.push(`${slug}: no topic in tools/blog-topics.json, so its related posts come from title words`);
warnings.push(...redirectWarnings);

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
    ...posts.filter(p => !p.noindex).map(p => entry(`${SITE}/blog/${p.slug}`, p.modified || p.date, "0.7", postLinks(p))),
].join(eol);
sitemap = sitemap.replace(/<\/urlset>/, `${blogEntries}${eol}</urlset>`);
writeFileSync(sitemapFile, sitemap);

const translated = posts.filter(p => p.translations.length).length;
console.log(`Kept out of the sitemap (noindex): ${posts.filter(p => p.noindex).length} posts`);
if (skipped.length) console.log(`Left out of hreflang: ${skipped.length} translation files not in their language's script`);
console.log(`Blog SEO: ${posts.length} posts in sitemap.xml; hreflang links on the blog page and ${translated} translated posts;`);
console.log(`related posts on ${linked} posts; FAQ structured data on ${faqs} posts.`);
console.log(`Main-page links (tools/keyword-map.json) on ${hubbed} posts.`);
if (warnings.length) console.log(`\nTo fix:\n- ${warnings.join("\n- ")}`);
