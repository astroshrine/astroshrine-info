// Writes the day's readings into the Horoscope (English), Rashifal (Hindi) and /<code>/rashifal pages themselves, so the HTML that search
// engines fetch carries the date and every sign's prediction, not empty boxes. rashifal/rashifal.js still refreshes the
// same boxes in the browser, so a visitor after midnight IST sees the new day even before this runs again.
//
//   node tools/daily-rashifal.mjs           (run daily just after midnight IST by .github/workflows/daily-rashifal.yml)
//
// Uses the same public API as the pages. A day the API has no readings for is left as it was. Running it twice changes nothing.

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SIGNS_EN, TRANSLATED, fields, firstSentence as first, pretty as prettyIn, readingOf, translate } from "../rashifal/fields.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://app-backend-production-a782.up.railway.app/v1/horoscope/daily";
const DAYS = { today: 0, yesterday: -1, tomorrow: 1 };
const istDate = plus => new Date(Date.now() + 5.5 * 3600e3 + plus * 864e5).toISOString().slice(0, 10);

// the weekday remedies live in rashifal.js; read them from there so the two never drift apart
const js = readFileSync(join(ROOT, "rashifal/rashifal.js"), "utf8");
const list = name => JSON.parse(js.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\]);`))[1].replace(/,\s*\]$/, "]"));
const REMEDY = { en: list("REMEDY"), hi: list("REMEDY_HI") };

const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const firstSentence = s => (String(s).match(/^.*?[.!?।](\s|$)/) || [s])[0].trim();
const pretty = (ymd, lang) => new Date(ymd + "T12:00:00Z").toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

async function readings(lang, ymd) {
    const r = await fetch(`${API}?lang=${lang}&date=${ymd}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = await r.json();
    if (d.date !== ymd || d.language !== lang || !d.horoscopes?.length) throw new Error(`no readings for ${ymd}`);
    return d;
}

// replace what is inside one kind of box; the boxes hold either the loading skeleton or an earlier day's text
const setInner = (html, open, inner, close) => html.replace(new RegExp(`(${open})[\\s\\S]*?(${close})`, "g"), (_, a, b) => a + inner + b);
const setDiv = (html, field, inner) => html.replace(
    new RegExp(`(<div class="rs-fill[^"]*" data-field="${field}"[^>]*>)(?:<div class="rf-skel[^"]*"></div>|<div>(?:<p[^>]*>[\\s\\S]*?</p>)*</div>|<p[^>]*>[\\s\\S]*?</p>)*(</div>)`), `$1${inner}$2`);
const setInline = (html, field, text) => html.replace(
    new RegExp(`(<(b|p) class="rs-fill" data-field="${field}"[^>]*>)[\\s\\S]*?(</\\2>)`), `$1${esc(text)}$3`);

function fillPage(file, lang, data, dayKey) {
    let html = readFileSync(file, "utf8");
    const before = html;
    const date = pretty(data.date, lang);
    const find = sign => data.horoscopes.find(h => String(h.englishName).trim().toLowerCase() === sign.toLowerCase());
    html = setInner(html, '<span class="rs-date"[^>]*>', esc(date), "</span>");
    // the day the page now holds; rashifal.js keeps these readings if the API cannot be reached
    html = html.replace(/(<(?:article|section) class="rs-(?:reading|index)"[^>]*?)(?: data-date="[^"]*")?( data-day=)/, `$1 data-date="${data.date}"$2`);

    // the sign list: one line of each sign's prediction under its name
    html = html.replace(/(<a class="rs-card" [^>]*data-sign="([^"]+)"[\s\S]*?<p class="rs-teaser">)[\s\S]*?(<\/p>)/g,
        (_, a, sign, b) => a + esc(find(sign) ? firstSentence(find(sign).prediction) : "") + b);

    // a sign's own page: the whole reading
    const m = html.match(/<article class="rs-reading"[^>]*data-sign="([^"]+)"[^>]*data-hinglish="([^"]+)"[^>]*data-hindi="([^"]+)"/);
    const h = m && find(m[1]);
    if (h) {
        const [, sign, hinglish, hindi] = m;
        const hiKa = { today: "आज का", yesterday: "बीते कल का", tomorrow: "कल का" }[dayKey];
        const Hing = { today: "Aaj ka", yesterday: "Beete kal ka", tomorrow: "Kal ka" }[dayKey];
        const word = { today: "today", yesterday: "yesterday", tomorrow: "tomorrow" }[dayKey];
        const lead = lang === "hi" ? `${hiKa} ${hindi} राशिफल, ${date}: ` : `${Hing} ${hinglish} rashifal, ${date}: `;
        html = setDiv(html, "overview", `<div><p class="rs-lead"><b>${esc(lead)}</b>${esc(h.prediction)}</p></div>`);
        for (const f of ["career", "love", "health"]) html = setDiv(html, f, `<p>${esc(h[f] || "—")}</p>`);
        html = setInline(html, "luckyNumber", h.luckyNumber ?? "—");
        html = setInline(html, "luckyColor", h.luckyColor || "—");
        html = setInline(html, "mood", h.mood || "—");
        html = setInline(html, "luckyTime", h.luckyTime || "—");
        html = setInline(html, "remedy", REMEDY[lang][new Date(data.date + "T12:00:00Z").getUTCDay()]);
        html = setInline(html, "faqNumber", h.luckyNumber == null ? "—" : lang === "hi"
            ? `${date} को ${hindi} राशि का शुभ अंक ${h.luckyNumber} है।` : `The lucky number for ${hinglish} rashi (${sign}) ${word}, ${date}, is ${h.luckyNumber}.`);
        html = setInline(html, "faqColor", lang === "hi"
            ? `${date} को ${hindi} राशि का शुभ रंग ${h.luckyColor} है।` : `The lucky color for ${sign} ${word}, ${date}, is ${h.luckyColor}.`);
        html = setInline(html, "faqCareer", lang === "hi" ? `${hindi} राशि (${hiKa} दिन): ${h.career}` : `For ${hinglish} Rashi ${word}: ${h.career}`);
    }
    if (html !== before) writeFileSync(file, html);
    return html !== before;
}

// a page in one of the other languages: every box from rashifal/fields.mjs
function fillLangPage(file, pack, data, dayKey) {
    let html = readFileSync(file, "utf8");
    const before = html;
    html = setInner(html, '<span class="rs-date"[^>]*>', esc(prettyIn(pack, data.date)), "</span>");
    html = html.replace(/(<(?:article|section) class="rs-(?:reading|index)"[^>]*?)(?: data-date="[^"]*")?( data-day=)/, `$1 data-date="${data.date}"$2`);
    html = html.replace(/(<a class="rs-card" [^>]*data-sign="([^"]+)"[\s\S]*?<p class="rs-teaser">)[\s\S]*?(<\/p>)/g,
        (all, a, sign, b) => { const h = readingOf(data, sign); return h ? a + esc(first(h.prediction)) + b : all; });
    const sign = html.match(/<article class="rs-reading"[^>]*data-sign="([^"]+)"/)?.[1];
    const f = sign && fields(pack, data, SIGNS_EN.indexOf(sign), dayKey);
    if (f) {
        html = setDiv(html, "overview", `<p class="rs-lead"><b>${esc(f.lead)}</b>${esc(f.prediction)}</p>`);
        for (const k of ["career", "love", "health"]) html = setDiv(html, k, `<p>${esc(f[k])}</p>`);
        for (const k of ["luckyNumber", "luckyColor", "luckyTime", "mood", "remedy", "faqNumber", "faqColor"]) html = setInline(html, k, f[k]);
    }
    if (html !== before) writeFileSync(file, html);
    return html !== before;
}

const json = path => JSON.parse(readFileSync(join(ROOT, path), "utf8"));
const others = readdirSync(join(ROOT, "rashifal/lang")).filter(f => /^[a-z]{2}\.json$/.test(f)).map(f => f.slice(0, 2));
let changed = 0;
for (const [dir, lang] of [["horoscope", "en"], ["rashifal", "hi"], ...others.map(c => [`${c}/rashifal`, c])]) {
    const pack = others.includes(lang) && json(`rashifal/lang/${lang}.json`);
    for (const [dayKey, plus] of Object.entries(DAYS)) {
        let data;
        try {
            data = TRANSLATED.includes(lang)
                ? translate(await readings("en", istDate(plus)), json(`rashifal/lang/${lang}-readings.json`))
                : await readings(lang, istDate(plus));
        } catch (e) { console.warn(`${dir} ${dayKey}: ${e.message}, left as it was`); continue; }
        const files = readdirSync(join(ROOT, dir)).filter(f => f.endsWith(".html")).filter(f => {
            const html = readFileSync(join(ROOT, dir, f), "utf8");
            return (html.match(/class="rs-(?:index|reading)"[^>]*data-day="([a-z]+)"/) || [])[1] === dayKey;
        });
        for (const f of files) changed += pack ? fillLangPage(join(ROOT, dir, f), pack, data, dayKey) : fillPage(join(ROOT, dir, f), lang, data, dayKey);
    }
}
console.log(`Daily rashifal: ${changed} pages updated`);
