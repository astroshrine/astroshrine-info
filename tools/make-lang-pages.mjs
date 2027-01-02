// Builds the home page and the main site pages in the other languages, each at its own address: /ta, /ta/kundli-milan ...
// They are the finished English pages with their text swapped, so run this after the pages themselves are changed:
//
//   npm run lang:pages
//   node tools/make-lang-pages.mjs --missing [page ...]   lists the texts a language does not have yet (JSON, per language)
//
// Texts: i18n/<code>.json (the language menu's, one per text) and tools/lang-pages/<code>.json (everything else). Keys are
// the English text. A paragraph with links or bold words in it is one key, its tags numbered: "See our <1>Privacy
// Policy</1> for details." A page is written in a language only when all its texts are there; the English page then
// links to it (hreflang) and the language menu opens it. Running it twice changes nothing.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.astroshrine.in";
const CODES = ["hi", "bn", "mr", "gu", "pa", "or", "as", "ta", "te", "kn", "ml", "ne", "ur", "sa"];
const PAGES = ["index", "services", "kundli-milan", "free-online-kundli", "kundli-analysis", "online-astrologer-consultation", "panchang-shubh-muhurat",
    "daily-horoscope-rashifal", "online-puja-booking", "rudrabhishek-puja-booking", "online-vastu-consultant", "online-numerology-consultation",
    "online-palmistry-consultation", "spiritual-guidance", "vedic-healers", "astrologer-in-raipur", "best-astrology-app-india", "best-kundli-app",
    "best-kundli-matching-app", "best-panchang-app", "best-app-to-talk-to-astrologer", "tarot-reading"];
// The 2027 topic pages are written in Hindi (tools/make-horoscope-2027.mjs): their keys are the Hindi text, in
// tools/lang-pages/2027/<code>.json, and English is one of their translations, at /en/horoscope-2027/...
const TOPICS = ["career", "business", "money", "love", "marriage", "education", "foreign-travel", "property-vehicle", "lucky-rashis", "challenging-rashis"].map(t => `horoscope-2027/${t}`);
const baseOf = page => TOPICS.includes(page) ? "hi" : "en";
const codesOf = page => baseOf(page) === "en" ? CODES : ["en", ...CODES.filter(c => c !== "hi")];
const WEBAPP = { ne: "hi", sa: "hi", ur: "en" }; // the web app does not have these three

// ─── a page as a tree that writes back exactly what it read ────────────────────────────
const VOID = new Set("area base br col embed hr img input link meta source track wbr path circle rect line use stop ellipse polygon polyline".split(" "));
const parse = html => {
    const root = { tag: "", open: "", kids: [], close: "" }, stack = [root];
    for (const t of html.match(/<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<(script|style|svg)\b[\s\S]*?<\/\1>|<\/?[a-zA-Z](?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+|</g)) {
        const top = stack.at(-1);
        if (/^<(!|script|style|svg)/i.test(t)) top.kids.push({ raw: t });
        else if (t.startsWith("</")) {
            const tag = t.slice(2, -1).trim().toLowerCase(), i = stack.findLastIndex(n => n.tag === tag);
            if (i > 0) { stack[i].close = t; stack.length = i; } else top.kids.push({ raw: t });
        } else if (t.startsWith("<") && t.length > 1) {
            const n = { tag: t.match(/^<([\w-]+)/)[1].toLowerCase(), open: t, kids: [], close: "" };
            top.kids.push(n);
            if (!VOID.has(n.tag) && !t.endsWith("/>")) stack.push(n);
        } else top.kids.push({ text: t });
    }
    return root;
};
const write = n => n.raw ?? n.text ?? n.open + n.kids.map(write).join("") + n.close;
const decode = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&(times|amp|lt|gt|quot|nbsp|bull|middot|rarr|larr|mdash|ndash|rsquo|lsquo|ldquo|rdquo|hellip|copy|deg);/g, (_, e) => ({ times: "×", amp: "&", lt: "<", gt: ">", quot: '"', nbsp: "\u00a0", bull: "•", middot: "·", rarr: "→", larr: "←", mdash: "—", ndash: "–", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", hellip: "…", copy: "©", deg: "°" })[e]);
const encode = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const norm = s => decode(s).replace(/\s+/g, " ").trim();
const hasWords = s => /\p{L}/u.test(s);
const INLINE = new Set("a b strong em span br sup sub mark u".split(" "));
const skipped = n => /\sdata-no-i18n\b/.test(n.open || "") || /\sclass="(?:[^"]* )?(?:af|lang-menu)(?: [^"]*)?"/.test(n.open || "");
// text that runs on around links or bold words: translated as a whole, tags numbered
const isMixed = n => n.kids.some(k => k.text && /\p{L}{2}/u.test(decode(k.text)) && !SAME(norm(k.text))) && n.kids.some(k => k.tag && hasText(k)) && n.kids.every(function ok(k) { return !k.tag || INLINE.has(k.tag) && !skipped(k) && k.kids.every(ok); });
const hasText = n => n.text ? hasWords(decode(n.text)) : (n.kids || []).some(hasText);
const mixedKey = n => {
    const tags = [];
    const go = k => k.text !== undefined ? decode(k.text) : k.raw !== undefined ? (tags.push(k), `<${tags.length}/>`) : (() => { tags.push(k); const i = tags.length; return k.kids.length ? `<${i}>${k.kids.map(go).join("")}</${i}>` : `<${i}/>`; })();
    return { key: n.kids.map(go).join("").replace(/\s+/g, " ").trim(), tags };
};
const fillTags = (s, tags) => encode(s).replace(/&lt;(\/?)(\d+)(\/?)&gt;/g, (_, end, i, self) => { const k = tags[i - 1]; return k.raw ?? (self ? k.open + k.close : end ? k.close : k.open); });
// names, prices and signs that stay as they are
const SAME = s => !hasWords(s) || /^(AstroShrine|Google Play|Instagram|Facebook|LinkedIn|YouTube|X|2027|AstroGems|PDF|AI|[\w.]+\.astroshrine\.in\S*|astroshrine\.in\S*|(?!(?:NE|SE|SW|NW)$)[A-Z]{2}|D\d+|[₹\d,.:%/+ –-]*(AM|PM)?( – [\d:]+ [AP]M)?)$/.test(s);
const ATTRS = /(\s(?:placeholder|aria-label|alt)=")([^"]+)(")/g;

/** Walks a page; tr(key) gives the text in the language or undefined. */
const swap = (n, tr) => {
    if (n.raw !== undefined || skipped(n)) return;
    if (n.text !== undefined) {
        const key = norm(n.text);
        if (SAME(key)) return;
        const t = tr(key);
        if (t !== undefined) n.text = n.text.match(/^\s*/)[0] + encode(t) + n.text.match(/\s*$/)[0];
        return;
    }
    if (n.tag) n.open = n.open.replace(ATTRS, (all, a, v, z) => { const k = norm(v); if (SAME(k)) return all; const t = tr(k); return t === undefined ? all : a + encode(t).replace(/"/g, "&quot;") + z; });
    if (n.tag && isMixed(n)) {
        const { key, tags } = mixedKey(n);
        tags.forEach(k => { if (k.open) k.open = k.open.replace(ATTRS, (all, a, v, z) => { const t = tr(norm(v)); return t === undefined ? all : a + encode(t).replace(/"/g, "&quot;") + z; }); });
        const t = tr(key);
        if (t !== undefined) n.kids = [{ raw: fillTags(t, tags) }];
        return;
    }
    n.kids.forEach(k => swap(k, tr));
};
const pathOf = (page, code) => code === baseOf(page) ? (page === "index" ? "/" : `/${page}`) : page === "index" ? `/${code}` : `/${code}/${page}`;
const fileOf = path => [join(ROOT, `${path}.html`), join(ROOT, path, "index.html")].find(existsSync);
const HEAD = /(<title>)([\s\S]*?)(<\/title>)|(<meta (?:name="description"|property="og:title"|property="og:description") content=")([^"]*)(")/g;
const LD = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g;
const LD_KEYS = new Set(["name", "headline", "description", "text"]);

/** The page's text in one language; every key it needs goes through tr. */
const translate = (html, tr) => {
    const at = html.indexOf("<body"), plain = {};
    const bare = s => s.replace(/<\/?\d+\/?>/g, "");
    const track = key => { const t = tr(key); plain[bare(key)] = t === undefined ? key : bare(t); return t; };
    const body = parse(html.slice(at));
    swap(body, track);
    const head = html.slice(0, at)
        .replace(HEAD, (_, a, t, b, c, d, e) => a ? a + encode(track(norm(t)) ?? decode(t)) + b : c + encode(track(norm(d)) ?? decode(d)).replace(/"/g, "&quot;") + e)
        .replace(LD, (_, a, json, b) => {
            const go = (o, k) => typeof o === "string" ? (LD_KEYS.has(k) && !SAME(norm(o)) ? plain[norm(o)] ?? plain[norm(o).replace(/\.html(?=\W|$)/g, "")] ?? tr(norm(o)) ?? o : o)
                : Array.isArray(o) ? o.map(x => go(x, k)) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([q, v]) => [q, go(v, q)])) : o;
            return `${a}\n${JSON.stringify(go(JSON.parse(json)), null, 2).replace(/</g, "\\u003c")}\n    ${b}`;
        });
    return head + write(body);
};

const read = f => readFileSync(join(ROOT, f), "utf8").replace(/\r\n/g, "\n");
const json = f => existsSync(join(ROOT, f)) ? JSON.parse(read(f)) : {};
const DICT = Object.fromEntries(["en", ...CODES].map(c => [c, { ...json(`i18n/${c}.json`), ...json(`tools/lang-pages/${c}.json`), ...json(`tools/lang-pages/2027/${c}.json`) }]));
// the menu and footer of every page are in English already
const textOf = (code, k) => DICT[code][k] ?? (code === "en" && !/[\u0900-\u097f]/.test(k) ? k : undefined);
// the English page as written by its own generator or by hand: without the links this script adds
const ALT = /\n[ \t]*<link rel="alternate" hreflang="[^>]*>/g;
// the Raipur page has a block in Hindi beside its English text: only those two pages need it
const forLang = (html, code) => code === "hi" ? html : html.replace(/<section class="sv-sec" aria-labelledby="air-hindi">[\s\S]*?<\/section>\s*/, "");
const source = page => read(`${page}.html`).replace(ALT, "").replace(/(<html lang="(?:en|hi)") data-lang-pages/, "$1");
const missing = (html, code) => { const out = new Set(); translate(forLang(html, code), k => { const t = textOf(code, k); if (t === undefined) out.add(k); return t; }); return [...out]; };

const args = process.argv.slice(2);
if (args[0] === "--missing") {
    const pages = args.slice(1).length ? args.slice(1) : PAGES;
    console.log(JSON.stringify(Object.fromEntries(["en", ...CODES].map(c => [c, [...new Set(pages.filter(p => codesOf(p).includes(c)).flatMap(p => missing(source(p), c)))]])), null, 1));
    process.exit();
}

// ─── write ─────────────────────────────────────────────────────────────────────────────
const ALL = [...PAGES, ...TOPICS];
const SRC = Object.fromEntries(ALL.map(p => [p, source(p)]));
const DONE = Object.fromEntries(ALL.map(p => [p, codesOf(p).filter(c => !missing(SRC[p], c).length)]));
const links = page => [baseOf(page), ...DONE[page]].map(c => [c, pathOf(page, c)]).concat([["x-default", pathOf(page, baseOf(page) === "en" || DONE[page].includes("en") ? "en" : "hi")]]).map(([c, p]) => `\n    <link rel="alternate" hreflang="${c}" href="${SITE}${p}">`).join("");
// where a link of the site leads in a language: the page of that language when there is one
const local = (path, code) => {
    const bare = path.replace(/\.html$/, "").replace(/^\/index$/, "/").replace(/(.)\/$/, "$1"), page = bare === "/" ? "index" : bare.slice(1);
    if (ALL.includes(page)) return DONE[page].includes(code) ? pathOf(page, code) : path;
    // the 12 signs' and the main 2027 page exist in every language among the rashifal pages
    const sign2027 = bare.match(/^\/horoscope-2027\/(\w+)$/);
    if (code === "en") return sign2027 ? `/horoscope/${sign2027[1]}-2027` : bare === "/2027-predictions" ? "/horoscope/2027" : path;
    if (code !== "hi" && sign2027) return `/${code}/rashifal/${sign2027[1]}-2027`;
    if (code !== "hi" && bare === "/2027-predictions") return `/${code}/rashifal/2027`;
    const to = `/${code}${bare.replace(/^\/horoscope(?=\/|$)/, "/rashifal")}`;
    if (code === "hi") return /^\/horoscope(\/|$)/.test(bare) ? bare.replace("/horoscope", "/rashifal") : path;
    return fileOf(to) ? to : path;
};
let written = 0, pages = 0;
const save = (f, html) => { const file = join(ROOT, f), old = existsSync(file) ? readFileSync(file, "utf8") : ""; if (old.replace(/\r\n/g, "\n") === html) return; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, old.includes("\r\n") ? html.replace(/\n/g, "\r\n") : html); written++; };
const paths = [];
// names for the label on the banner's zodiac wheel (panchang-hero.js); the Hindi ones are in the script itself
const sky = code => { if (code === "hi" || code === "en") return ""; const d = JSON.parse(readFileSync(join(ROOT, `rashifal/lang/${code}.json`), "utf8")); return ` data-sky="${[d.planets[1], d.signs, d.naks].join("|")}"`; };
// names for the home page's panchang box (panchang.js)
const TITHI = JSON.parse(read("tools/lang-pages/tithi.json"));
const hiSky = () => { const p = read("panchang.js"), list = v => JSON.parse(p.match(new RegExp(`const ${v} = (\\[.*?\\]);`))[1]).map(x => x.split("|")[1]); return { signs: list("RASHI"), naks: list("NAK") }; };
const boxNames = code => { const d = code === "hi" ? hiSky() : JSON.parse(read(`rashifal/lang/${code}.json`)); return [...TITHI[code], ...d.signs, ...d.naks].join("|"); };
for (const page of ALL) {
    const base = baseOf(page), canonical = `<link rel="canonical" href="${SITE}${pathOf(page, base)}">`;
    if (!SRC[page].includes(canonical)) throw new Error(`${page}.html: canonical link not found`);
    if (DONE[page].length) save(`${page}.html`, SRC[page].replace(`<html lang="${base}"`, `<html lang="${base}" data-lang-pages`).replace(canonical, () => canonical + links(page)));
    for (const code of DONE[page]) {
        const path = pathOf(page, code), url = SITE + pathOf(page, base);
        let html = translate(forLang(SRC[page], code), k => textOf(code, k));
        html = html.replace(/<html lang="(en|hi)"( data-default-lang="hi")?/, () => `<html lang="${code}" data-lang-pages data-lang-fixed${html.includes("orb-tithi") ? sky(code) : ""}${code === "en" ? "" : ' class="is-hi"'}`)
            .replace('property="og:locale" content="hi_IN"', `property="og:locale" content="${code}_IN"`)
            .replace(canonical, () => `<link rel="canonical" href="${SITE}${path}">${links(page)}`)
            .replace(`property="og:url" content="${url}"`, `property="og:url" content="${SITE}${path}"`)
            .replace(LD, (_, a, j, b) => a + j.replaceAll(`"${url}"`, `"${SITE}${path}"`).replace(/"inLanguage": "(?:en|hi)(?:-IN)?"/g, `"inLanguage": "${code}"`) + b)
            .replace(/(\s(?:href|src)=")(?!https?:|\/|#|mailto:|tel:|data:|javascript:)([^"]+)/g, "$1/$2")
            .replace(/(url\(['"]?)(?!https?:|\/|#|data:|['"])([^)]+\))/g, "$1/$2")
            .replace(/(<a\b[^>]*?\shref=")(\/[^"#?]*)/g, (_, a, p) => a + local(p, code))
            .replace(/(href="https:\/\/app\.astroshrine\.in\/)[a-z]{2}(?=[/"])/g, `$1${WEBAPP[code] || code}`)
            .replace(/<(main|footer|div class="sp-card")(?=[\s>])/g, m => code === "ur" ? `${m} dir="rtl"` : m)
            .replace("data-panchang-now", () => `data-panchang-now data-names="${boxNames(code)}"`)
            .replace("<body", () => `<!-- Written by tools/make-lang-pages.mjs from /${page}.html: edit that page or tools/lang-pages/${code}.json. -->\n<body`);
        // Urdu runs right to left: arrows point the other way, times and prices keep their order
        if (code === "ur") html = html.replace(/ph-arrow-right\b/g, "ph-arrow-left").replace(/>([\d:]+ [AP]M[^<\p{Script=Arabic}]*)</gu, '><bdi dir="ltr">$1</bdi><');
        save(`${path.slice(1)}${page === "index" ? "/index" : ""}.html`, html);
        paths.push(path); pages++;
    }
}
const sm = join(ROOT, "sitemap.xml"), raw = readFileSync(sm, "utf8").replace(/\r\n/g, "\n"), anchor = `  <url>\n    <loc>${SITE}/panchang</loc>`;
if (!raw.includes(anchor)) throw new Error("sitemap.xml: /panchang entry not found");
const add = paths.filter(p => !raw.includes(`<loc>${SITE}${p}</loc>`)).map(p => `  <url>\n    <loc>${SITE}${p}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${/^\/..$/.test(p) ? "0.9" : "0.7"}</priority>\n  </url>\n`).join("");
if (add) writeFileSync(sm, raw.replace(anchor, () => add + anchor));
console.log(`language pages: ${pages} (${written} files changed); complete in: ${ALL.map(p => `${p} ${DONE[p].length}`).join(", ")}`);
