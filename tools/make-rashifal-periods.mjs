// Builds the weekly, monthly, 2027 and by-topic (love, career, money, health) horoscope pages next to the daily ones, in
// all fifteen languages: an index and one page per Moon sign for each kind.
//   English /horoscope/weekly, /horoscope/aries-weekly, aries-monthly, aries-2027, aries-love ...
//   Hindi   /rashifal/...   (its 2027 pages are the longer /horoscope-2027/<sign>, made by make-horoscope-2027.mjs)
//   others  /<code>/rashifal/...
//
//   npm run rashifal:periods      (also run every night by .github/workflows/daily-rashifal.yml)
//
// Nothing is written by hand for a week or a month: the signs of the planets are worked out here (Lahiri ayanamsha, as on
// the Panchang page), counted from the Moon sign, and each house has its text in rashifal/periods/<code>.json (from the
// AstroShrine Kundli app). A page changes when its week (Monday to Sunday) or month does. Running it twice changes nothing.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import assert from "node:assert/strict";
import { istDate, pretty, put } from "../rashifal/fields.mjs";
import { ACCENT, KINDS, LANG_CODES, NAK_HI, ORRERY, PLANET, ROOT, SIGNS, SITE, crumbs, esc, faqLd, kindPath, medal, nakshatrasOf, naksEn, page, services, wordsOf } from "./rashifal-shell.mjs";

const A = createRequire(import.meta.url)("../assets/astronomy.min.js");
const YEAR = 2027, paths = [];

// The 2027 page of a language links to its by-topic pages (/<code>/horoscope-2027/<topic>, made by make-lang-pages.mjs from these texts)
const TOPICS_2027 = { career: "करियर और प्रमोशन 2027", business: "व्यापार 2027", money: "धन लाभ 2027", love: "लव लाइफ़ 2027", marriage: "विवाह के योग 2027", education: "शिक्षा और परीक्षा 2027",
    "foreign-travel": "विदेश यात्रा 2027", "property-vehicle": "घर और वाहन 2027", "lucky-rashis": "2027 में लाभ वाली राशियाँ", "challenging-rashis": "2027 में सावधानी वाली राशियाँ" };
const topicLinks = code => {
    const file = join(ROOT, "tools", "lang-pages", "2027", `${code}.json`);
    if (!existsSync(file)) return "";
    const D = JSON.parse(readFileSync(file, "utf8"));
    return `\n    <nav class="rs-topics">${Object.entries(TOPICS_2027).map(([t, hi]) => `<a href="/${code}/horoscope-2027/${t}">${D[hi]}</a>`).join("")}</nav>`;
};
let written = 0;

// ─── the sky ───────────────────────────────────────────────────────────────────────
const BODIES = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]; // 0-6; 7 Rahu, 8 Ketu
const day = (ymd, n) => new Date(Date.parse(`${ymd}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const weekday = ymd => new Date(`${ymd}T12:00:00Z`).getUTCDay();
const seen = new Map();
/** Sign (0 = Aries) of a planet at noon IST, or at midnight when the day begins. */
function signOf(p, ymd, clock = "12:00") {
    const key = `${p} ${ymd} ${clock}`;
    if (!seen.has(key)) {
        const t = A.MakeTime(new Date(`${ymd}T${clock}:00+05:30`)), b = BODIES[p];
        const lon = p === 7 ? 125.04452 - 0.05295376 * t.tt // mean node
            : p === 8 ? 305.04452 - 0.05295376 * t.tt
            : p === 1 ? A.EclipticGeoMoon(t).lon : p === 0 ? A.SunPosition(t).elon : A.Ecliptic(A.GeoVector(b, t, true)).elon;
        const sid = (((lon - 23.85306 - 0.0139694 * (t.tt / 365.25)) % 360) + 360) % 360;
        seen.set(key, Math.floor(sid / 30));
    }
    return seen.get(key);
}
/** Sign changes of a planet from one date to another: the IST day on which it enters the new sign. */
function changes(p, from, to) {
    const out = [];
    for (let d = from; d <= to; d = day(d, 1)) { const a = signOf(p, d, "00:00"), b = signOf(p, day(d, 1), "00:00"); if (a !== b) out.push({ p, date: d, from: a, to: b }); }
    return out;
}
assert.deepEqual([4, 6].flatMap(p => changes(p, "2027-01-01", "2027-12-31").map(c => c.date)), ["2027-01-25", "2027-06-26", "2027-11-26", "2027-06-03", "2027-10-20"]); // as on /2027-predictions
assert.equal(signOf(7, "2027-06-01"), 9);

// ─── the reading ───────────────────────────────────────────────────────────────────
const houseOf = (sign, rashi) => (sign - rashi + 12) % 12 + 1;
// favourable houses of each planet from the Moon sign (classical gochar), as in the Kundli app
const GOOD = [[3, 6, 10, 11], [1, 3, 6, 7, 10, 11], [3, 6, 11], [2, 4, 6, 8, 10, 11], [2, 5, 7, 9, 11], [1, 2, 3, 4, 5, 8, 9, 11, 12], [3, 6, 11], [3, 6, 11], [3, 6, 11]];
const planetTone = (p, h) => GOOD[p].includes(h) ? 0 : [1, 8, 12].includes(h) ? 2 : 1;
const moonTone = h => GOOD[1].includes(h) ? 0 : [4, 8, 12].includes(h) ? 2 : 1;
const AREAS = ["work", "money", "love", "study", "health"];
const AREA_PLANETS = { work: [0, 6, 3], money: [4, 5, 3], love: [5, 2, 4], study: [3, 4, 1], health: [1, 0, 2] };
// tone of an area on a date: 0 good, 1 mixed, 2 take care. The Moon changes sign too quickly to stand for a week or a month.
const areaTone = (area, r, date) => {
    const ps = AREA_PLANETS[area].filter(p => p !== 1), good = ps.filter(p => GOOD[p].includes(houseOf(signOf(p, date), r))).length;
    return good * 2 > ps.length ? 0 : good > 0 ? 1 : 2;
};
const TOPICS = { love: ["love", [5, 7, 11]], career: ["work", [6, 10, 11]], money: ["money", [2, 10, 11]], health: ["health", [1, 3, 6]] }; // its area, and the Moon's houses that help it
const LORD = SIGNS.map(s => ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].indexOf(s[5].split(" ")[0]));

const today = istDate(0), monday = day(today, -((weekday(today) + 6) % 7));
const week = n => Array.from({ length: 7 }, (_, i) => day(monday, n * 7 + i));
const month = today.slice(0, 7), days = Array.from({ length: new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate() }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
const MONTHS = Array.from({ length: 12 }, (_, m) => `${YEAR}-${String(m + 1).padStart(2, "0")}`);

for (const code of LANG_CODES) {
    const P = wordsOf(code), L = { code, L: P.L, name: P.name, fixed: true };
    const base = code === "en" ? "/horoscope" : code === "hi" ? "/rashifal" : `/${code}/rashifal`;
    for (const k of ["planets", "signs", "months", "weekdays", "moon", "sun", "guru", "shani", "bhav", "remedies"]) assert(Array.isArray(P[k]) && P[k].every(x => typeof x === "string" && x), `${code}: ${k}`);
    for (const [k, v] of Object.entries(P)) assert(Array.isArray(v) || typeof v === "string", `${code}: ${k}`);
    const areaText = (a, tone) => P.area[AREAS.indexOf(a) * 3 + tone];
    const planet = p => p === 7 ? P.rahu : p === 8 ? P.ketu : P.planets[p];
    const badge = tone => `<span class="rs-rate rs-rate--${["good", "mid", "low"][tone]}">${P.rate[tone]}</span>`;
    const dot = tone => `<i class="rs-dot rs-dot--${["good", "mid", "low"][tone]}" role="img" aria-label="${P.rate[tone]}"></i>`;
    const dm = ymd => `${Number(ymd.slice(8))} ${P.months[Number(ymd.slice(5, 7)) - 1]}`;
    const span = (a, b) => `${a.slice(0, 4) === b.slice(0, 4) ? dm(a) : pretty(P, a)} – ${pretty(P, b)}`;
    // "4, 5, 12 January; 2 February"
    const dates = list => { const by = {}; for (const d of list) (by[d.slice(0, 7)] ??= []).push(Number(d.slice(8))); return Object.entries(by).map(([m, ds]) => `${ds.join(", ")} ${P.months[Number(m.slice(5)) - 1]}`).join("; "); };
    const sec = (h, body) => `<section class="rs-sec"><h2>${esc(h)}</h2>\n    ${body}</section>`;
    const table = (heads, rows) => `<div class="rs-tablewrap"><table class="rs-table"><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>\n        ${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join("")}</tr>`).join("\n        ")}\n    </tbody></table></div>`;
    const planetRows = (ps, r, date) => table([P.planet, P.sign, P.house, P.theme, ""], ps.map(p => { const s = signOf(p, date), h = houseOf(s, r); return [`${PLANET[BODIES[p]] ? `${PLANET[BODIES[p]]}&#xFE0E; ` : ""}${planet(p)}`, P.signs[s], h, esc(P.bhav[h - 1]), badge(planetTone(p, h))]; }));
    const areaBoxes = (r, date) => `<div class="rs-grid">${AREAS.map(a => { const t = areaTone(a, r, date); return `<section class="rs-box"><h3>${P[a]} ${badge(t)}</h3><p>${esc(areaText(a, t))}</p></section>`; }).join("")}</div>`;
    const dotTable = rows => `${table(["", ...AREAS.map(a => P[a])], rows.map(([label, r, date]) => [label, ...AREAS.map(a => dot(areaTone(a, r, date)))])).replace('class="rs-table"', 'class="rs-table rs-dots"')}\n    <p class="rs-small">${esc(P.dots)}</p>`;
    const names = list => list.map(a => P[a]).join(", ");
    /** "Best support: …  Take care with: …" */
    const verdict = (r, date) => {
        const by = t => AREAS.filter(a => areaTone(a, r, date) === t), good = by(0), care = by(2);
        return [good.length && put(P.best, { l: names(good) }), care.length && put(P.careful, { l: names(care) })].filter(Boolean).join(" ") || areaText("work", 1);
    };
    const moonHouse = (d, r) => houseOf(signOf(1, d), r);
    // days one after another with the Moon in the same sign share one reading
    const moonRuns = list => list.reduce((runs, d) => { const last = runs.at(-1); if (last && signOf(1, last[0]) === signOf(1, d)) last.push(d); else runs.push([d]); return runs; }, []);
    const moonDays = (list, houses, r) => list.filter(d => houses.includes(moonHouse(d, r)));
    const dayFacts = (good, quiet) => `<dl class="rs-facts"><div><dt>${P.goodDays}</dt><dd>${dates(good) || P.usual}</dd></div><div><dt>${P.quiet}</dt><dd>${dates(quiet) || "–"}</dd></div></dl>`;
    const slow = (texts, p, r, from, to) => {
        const cuts = [{ from, s: signOf(p, from) }, ...changes(p, from, to).map(c => ({ from: c.date, s: c.to }))];
        return cuts.map((c, i) => { const h = houseOf(c.s, r); return { when: span(c.from, cuts[i + 1]?.from ?? to), tone: planetTone(p, h), text: texts[h - 1] }; });
    };
    const slowList = items => `<ul class="rs-spans">${items.map(x => `<li><b>${x.when}</b> ${badge(x.tone)}<p>${esc(x.text)}</p></li>`).join("")}</ul>`;
    const monthsWith = (r, test) => MONTHS.filter(m => test(m)).map(m => P.months[Number(m.slice(5)) - 1]).join(", ");
    // a month is good (or to take care) for the sign when most of its five areas are
    const monthScore = (r, m) => { const t = AREAS.map(a => areaTone(a, r, `${m}-15`)); return t.filter(x => x === 0).length - t.filter(x => x === 2).length; };
    const goodMonths = r => { const s = MONTHS.map(m => monthScore(r, m)), top = Math.max(...s); return monthsWith(r, m => monthScore(r, m) >= Math.max(top - 1, 1)) || P.usual; };
    const careMonths = r => monthsWith(r, m => monthScore(r, m) <= -2) || "–";

    // kind → { when, lead(r), body(r), faq(r) }
    const thisWeek = week(0), mid = thisWeek[3], jupSat = r => [P.guru[houseOf(signOf(4, today), r) - 1], P.shani[houseOf(signOf(6, today), r) - 1]].join(" ");
    const build = {
        weekly: {
            when: span(thisWeek[0], thisWeek[6]), lead: r => verdict(r, mid),
            body: r => [
                sec(P.days, `<ul class="rs-week">${moonRuns(thisWeek).map(run => { const d = run[0], h = moonHouse(d, r); return `<li><div>${run.map(x => `<b>${P.weekdays[weekday(x)]}</b>`).join("")}<small>${dates(run)}</small></div><div>${badge(moonTone(h))}<small>${put(P.moonIn, { m: P.signs[signOf(1, d)], n: h })}</small><p>${esc(P.moon[h - 1])}</p></div></li>`; }).join("\n        ")}</ul>`),
                `<section class="rs-sec">${areaBoxes(r, mid)}</section>`,
                sec(P.where, planetRows([0, 2, 3, 4, 5, 6, 7, 8], r, mid)),
            ],
            days: r => thisWeek.filter(d => moonTone(moonHouse(d, r)) === 0),
        },
        monthly: {
            when: `${P.months[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`, lead: r => `${P.sun[houseOf(signOf(0, `${month}-20`), r) - 1]} ${verdict(r, `${month}-15`)}`,
            body: r => {
                const moves = [0, 2, 3, 4, 5, 6, 7, 8].flatMap(p => changes(p, days[0], days.at(-1))).sort((a, b) => a.date < b.date ? -1 : 1);
                return [
                    `<section class="rs-sec">${areaBoxes(r, `${month}-15`)}</section>`,
                    sec(P.weeks, dotTable([1, 8, 15, 22].map((d, i, all) => [`${d}–${i < 3 ? all[i + 1] - 1 : days.length} ${P.months[Number(month.slice(5)) - 1]}`, r, `${month}-${String(d + 3).padStart(2, "0")}`]))),
                    `<section class="rs-sec">${dayFacts(moonDays(days, [3, 10, 11], r), moonDays(days, [8, 12], r))}</section>`,
                    moves.length && sec(P.moves, table([P.date, P.planet, P.sign, P.house, P.theme], moves.map(c => { const h = houseOf(c.to, r); return [dm(c.date), planet(c.p), `${P.signs[c.from]} ${code === "ur" ? "←" : "→"} ${P.signs[c.to]}`, h, esc(P.bhav[h - 1])]; }))),
                    sec(`${planet(4)}, ${planet(6)}`, slowList([...slow(P.guru, 4, r, days[0], days.at(-1)), ...slow(P.shani, 6, r, days[0], days.at(-1))])),
                ];
            },
            days: r => moonDays(days, [3, 10, 11], r),
        },
        [YEAR]: {
            when: String(YEAR), lead: r => `${P.goodM}: ${goodMonths(r)}. ${slow(P.guru, 4, r, `${YEAR}-01-01`, `${YEAR}-12-31`)[1].text}`,
            body: r => [
                `<section class="rs-sec"><dl class="rs-facts"><div><dt>${P.goodM}</dt><dd>${goodMonths(r)}</dd></div><div><dt>${P.careM}</dt><dd>${careMonths(r)}</dd></div></dl></section>`,
                sec(P.byMonth, dotTable(MONTHS.map((m, i) => [P.months[i], r, `${m}-15`]))),
                sec(`${P.guruT} ${YEAR}`, slowList(slow(P.guru, 4, r, `${YEAR}-01-01`, `${YEAR}-12-31`))),
                sec(`${P.shaniT} ${YEAR}`, slowList(slow(P.shani, 6, r, `${YEAR}-01-01`, `${YEAR}-12-31`))),
                sec(`${P.rahu}, ${P.ketu} ${YEAR}`, planetRows([7, 8], r, `${YEAR}-06-15`)),
            ],
        },
    };
    for (const [topic, [area, houses]] of Object.entries(TOPICS)) {
        const four = [0, 1, 2, 3].map(week), all = four.flat(), tone = r => areaTone(area, r, mid);
        const months = (r, t) => monthsWith(r, m => areaTone(area, r, `${m}-15`) === t);
        build[topic] = {
            when: span(thisWeek[0], thisWeek[6]), lead: r => areaText(area, tone(r)), tone,
            body: r => [
                topic === "love" && `<section class="rs-sec"><div class="rs-grid rs-grid--two">${[P.couple, P.single].map((h, i) => `<section class="rs-box"><h3>${h}</h3><p>${esc(P.love_text[tone(r) * 2 + i])}</p></section>`).join("")}</div></section>`,
                sec(P.where, planetRows(AREA_PLANETS[area], r, mid)),
                sec(P.weeks, table([P.week, "", P.goodDays], four.map(w => [span(w[0], w[6]), badge(areaTone(area, r, w[3])), dates(moonDays(w, houses, r)) || P.usual]))),
                sec(`${P.byMonth} ${YEAR}`, `<ul class="rs-months">${MONTHS.map((m, i) => `<li>${dot(areaTone(area, r, `${m}-15`))} ${P.months[i]}</li>`).join("")}</ul>
    <p class="rs-small">${esc(P.dots)}</p>
    <dl class="rs-facts"><div><dt>${P.goodM}</dt><dd>${months(r, 0) || P.usual}</dd></div><div><dt>${P.careM}</dt><dd>${months(r, 2) || "–"}</dd></div></dl>`),
                sec(`${planet(4)}, ${planet(6)}`, slowList([...slow(P.guru, 4, r, all[0], all.at(-1)), ...slow(P.shani, 6, r, all[0], all.at(-1))])),
            ],
            days: r => moonDays(all, houses, r), months: r => months(r, 0),
        };
    }

    for (const [kind, key] of KINDS) {
        if (code === "hi" && kind === String(YEAR)) continue; // /horoscope-2027/<sign>
        const B = build[kind], T = P[key], alternates = slug => LANG_CODES.map(c => ({ code: c, name: wordsOf(c).name, path: kindPath(c, kind, slug) }));
        const icon = { weekly: "calendar-dots", monthly: "calendar", [YEAR]: "calendar-star", love: "heart", career: "briefcase", money: "coins", health: "heartbeat" }[kind];
        const when = kind === String(YEAR) ? "" : B.when;
        const hero = (h1, lead, art, accent = "") => `
<section class="pc-hero rs-hero" aria-labelledby="rs-h1"${accent && ` data-accent="${accent}"`}>
    <canvas class="pc-liquid" aria-hidden="true"></canvas>
    <div class="pc-hero-in" data-no-i18n>
        <span class="kicker"><i class="ph ph-${icon}" aria-hidden="true"></i><span>${when || T}</span></span>
        <h1 id="rs-h1">${esc(h1)}</h1>
        <p>${esc(lead)}</p>
    </div>
    ${art}
</section>`;
        const tail = `
    ${services(P.svcH, P.svcP, P.app, P.svc)}
    <p class="pc-note">${P.note}</p>`;
        const write = (slug, o) => { const f = join(ROOT, `${kindPath(code, kind, slug).slice(1)}.html`), html = page({ L, path: kindPath(code, kind, slug), alternates: alternates(slug), kind, slug, by: "make-rashifal-periods.mjs: edit that file, then run npm run rashifal:periods", ...o }); if (!existsSync(f) || readFileSync(f, "utf8") !== html) { writeFileSync(f, html); written++; } paths.push(kindPath(code, kind, slug)); };

        SIGNS.forEach(([slug, , hing, , , , element], r) => {
            const s = P.signs[r], lord = P.planets[LORD[r]], w = { s, p: lord, e: P.els?.[["Fire", "Earth", "Air", "Water"].indexOf(element)] };
            const h1 = put(P.h ?? "{s} {t}", { s, t: T }), path = kindPath(code, kind, slug), lead = B.lead(r);
            const good = B.days && dates(B.days(r)), faq = [
                good && [put(P.qDays, w), `${good}.`],
                kind === String(YEAR) && [put(P.qMonths, w), `${goodMonths(r)}.`],
                B.months && [`${T}: ${put(P.qMonths, w)}`, `${B.months(r) || P.usual}.`],
                [put(P.qSlow, w), jupSat(r)],
                [P.q1, P.a1], [put(P.q3, w), put(P.a3, w)],
            ].filter(Boolean);
            const naks = code === "en" ? naksEn(r).map(n => n.replace(/ \(.*/, "")) : nakshatrasOf(r).map(n => (code === "hi" ? NAK_HI : P.naks)[n.k]);
            write(slug, {
                title: `${h1}${when && `: ${when}`} | AstroShrine`,
                description: `${h1}${code === "en" || code === "hi" ? ` (${hing} Rashi)` : ""}${when && `, ${when}`}: ${lead} ${[P.remedy, P.svc[0], P.svc[1], P.svc[2]].join(", ")}.`,
                jsonld: { "@context": "https://schema.org", "@graph": [crumbs([[P.home, "/"], [P.L, base], [T, kindPath(code, kind)], [s, path]]), faqLd(faq)] },
                body: `${hero(h1, lead, medal(r, naks.join("|"), `${s} &middot; ${hing}`, lord), ACCENT[element])}

<div data-no-i18n>
<nav class="rs-crumbs" aria-label="${P.L}"><a href="/">${P.home}</a> <span>/</span> <a href="${base}">${P.L}</a> <span>/</span> <a href="${kindPath(code, kind)}">${T}</a> <span>/</span> <span>${s}</span></nav>

<article class="rs-period">
    <section class="rs-sec"><h2>${P.glance}</h2><p class="rs-lead"><b>${esc(h1)}${when && `, ${when}`}: </b>${esc(lead)}${B.tone ? ` ${badge(B.tone(r))}` : ""}</p><p class="rs-small">${esc(put(P.intro, w))}</p></section>
${B.body(r).filter(Boolean).join("\n")}
    ${sec(P.remedy, `<p>${esc(P.remedies[LORD[r]])}</p>`)}
    <section class="rs-faq"><h2>${P.faq}</h2>
        ${faq.map(([q, a], i) => `<details${i < 2 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
    </section>
</article>

<section class="rs-more">
    <h2>${T}</h2>
    <nav class="rs-others" aria-label="${T}">
        ${SIGNS.map(([s2, en, , , glyph], n) => `<a href="${kindPath(code, kind, s2)}"${n === r ? ' aria-current="page"' : ""}><span class="rf-glyph">${glyph}&#xFE0E;</span><b>${P.signs[n]}</b>${code === "en" ? "" : `<small lang="en">${en}</small>`}</a>`).join("\n        ")}
    </nav>${tail}
</section>
</div>
`,
            });
        });

        write(null, {
            title: `${T}${when && `: ${when}`} | AstroShrine`,
            description: `${T}${when && `, ${when}`}: ${P.signs.join(", ")}. ${P.pick} ${P.svc.slice(0, 3).join(", ")}.`,
            sky: true,
            jsonld: { "@context": "https://schema.org", "@graph": [crumbs([[P.home, "/"], [P.L, base], [T, kindPath(code, kind)]]), { "@type": "ItemList", itemListElement: SIGNS.map(([slug], n) => ({ "@type": "ListItem", position: n + 1, name: put(P.h ?? "{s} {t}", { s: P.signs[n], t: T }), url: SITE + kindPath(code, kind, slug) })) }] },
            body: `${hero(T, P.pick, ORRERY)}

<section class="rs-index rs-index--static" aria-label="${T}" data-no-i18n>
    ${SIGNS.map(([slug, en, , , glyph], n) => `<a class="rs-card" href="${kindPath(code, kind, slug)}">
        <span class="rs-card-glyph" aria-hidden="true">${glyph}&#xFE0E;</span>
        <b>${P.signs[n]}${code === "en" ? "" : ` <span lang="en">${en}</span>`}</b>
        <p class="rs-teaser">${esc(B.lead(n))}</p>
        <span class="rs-go">${P.read} <i class="ph ph-arrow-${code === "ur" ? "left" : "right"}" aria-hidden="true"></i></span>
    </a>`).join("\n    ")}
</section>

<section class="rs-more" data-no-i18n>${kind === String(YEAR) ? topicLinks(code) : ""}${tail}
</section>
`,
        });
    }
}

const sitemapFile = join(ROOT, "sitemap.xml"), raw = readFileSync(sitemapFile, "utf8"), anchor = `  <url>\n    <loc>${SITE}/panchang</loc>`;
let sitemap = raw.replace(/\r\n/g, "\n"), added = "";
assert(sitemap.includes(anchor), "sitemap.xml: /panchang entry not found");
for (const p of paths) if (!sitemap.includes(`<loc>${SITE}${p}</loc>`)) added += `  <url>\n    <loc>${SITE}${p}</loc>\n    <changefreq>${/monthly$/.test(p) ? "monthly" : /2027$/.test(p) ? "yearly" : "weekly"}</changefreq>\n    <priority>0.6</priority>\n  </url>\n`;
if (added) writeFileSync(sitemapFile, sitemap.replace(anchor, () => added + anchor));
console.log(`rashifal periods: ${paths.length} pages, ${written} written`);
