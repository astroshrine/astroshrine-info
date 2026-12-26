// The blog poster (1200x630): a clean title card on navy and, on the right, a picture made for the post's niche, with
// the AstroShrine footer. Used by make-posters.mjs with --style comic. The Sun, Moon and planets are real NASA photos
// (assets/planets/*.webp, see assets/planets/CREDITS.md; the poster then credits NASA); Rahu and Ketu, which are not
// bodies, are drawn as an eclipse and a comet.
// The picture and the small label above the title come from the title:
//   "<ग्रह> <n> भाव में" → a Kundli chart with that house lit and the planet sitting in it   label "ग्रह और भाव"
//   "लग्नेश <n> भाव में" → the chart with लग्न in the top house and a crown in house n          label "लग्नेश और भाव"
//   "कुंडली का <n> भाव" → the chart with that house lit and numbered, and the house's karaka    label "भाव गाइड"
//   नक्षत्र  → the Moon, the nakshatra's ruling planet, its stars and its number (n / 27)       label "नक्षत्र गाइड"
//   लग्न     → the sign's badge and the Sun rising over the horizon                             label "लग्न गाइड"
//   महादशा   → the planet and its Vimshottari years                                             label "महादशा गाइड"
//   named ideas: काल सर्प, ग्रह युद्ध, नीच भंग, लक्ष्मी योग, गंडांत, मारक, चंद्र कुंडली, दिग्बल, षड्बल,
//   भाव चलित, सप्तमांश, KP सब लॉर्ड, उपपद, आरूढ़, पुष्कर, भावात भावम → a picture of that idea
//   by the start of the title: the Jyotish yogas with guides (a chart with their houses lit, or the Moon or Sun with a
//   planet either side) "योग गाइड" · तिथि / करण / पंचांग के 27 योग (Moon phases, Sun and Moon) "पंचांग गाइड" · ताजिक
//   वर्षफल (the Sun's yearly return) · लाल किताब (a red book) · "<n> मुखी रुद्राक्ष" (a bead with n lines) · tarot cards
//   (a card with its number and a picture of our own) · "<weekday> व्रत" (that day's planet over a diya) · मुहूर्त (a clock
//   and a kalash) · संस्कार (a kalash and a diya) · "सपने में …" (the Moon and a dream cloud) · "<हृदय|मस्तिष्क|…> रेखा" (a
//   hand with that line lit)
//   otherwise: the planets named (two for a pair) · a sign named → its badge · else a Kundli chart with the Sun

import { existsSync, readFileSync } from "node:fs";

const W = 1200, H = 630;
const INK = "#13204d";
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const VS = "\uFE0E"; // draw zodiac glyphs as text, not emoji

const PLANETS = {
    sun:     { hi: ["सूर्य", "रवि"], en: ["Sun", "Surya"], body: "#FFC83D", shade: "#F29A0B", years: 6 },
    moon:    { hi: ["चंद्र", "चन्द्र"], en: ["Moon", "Chandra"], body: "#FFF4C9", shade: "#E3CD7C", years: 10 },
    mars:    { hi: ["मंगल"], en: ["Mars", "Mangal"], body: "#EF5B35", shade: "#B9381A", years: 7 },
    mercury: { hi: ["बुध"], en: ["Mercury", "Budh"], body: "#3CCBA6", shade: "#1D9A7B", years: 17 },
    jupiter: { hi: ["गुरु", "बृहस्पति"], en: ["Jupiter", "Guru"], body: "#F6BE72", shade: "#D98B3A", years: 16 },
    venus:   { hi: ["शुक्र"], en: ["Venus", "Shukra"], body: "#FFD3E4", shade: "#EE98BC", years: 20 },
    saturn:  { hi: ["शनि"], en: ["Saturn", "Shani"], body: "#6F7FE6", shade: "#4553B8", years: 19 },
    rahu:    { hi: ["राहु"], en: ["Rahu"], body: "#8A5CC8", shade: "#5C3793", years: 18 },
    ketu:    { hi: ["केतु"], en: ["Ketu"], body: "#9AA3B8", shade: "#687189", years: 7 },
};
const SIGNS = [["मेष", "Aries", "♈"], ["वृषभ", "Taurus", "♉"], ["मिथुन", "Gemini", "♊"], ["कर्क", "Cancer", "♋"],
    ["सिंह", "Leo", "♌"], ["कन्या", "Virgo", "♍"], ["तुला", "Libra", "♎"], ["वृश्चिक", "Scorpio", "♏"],
    ["धनु", "Sagittarius", "♐"], ["मकर", "Capricorn", "♑"], ["कुंभ", "Aquarius", "♒"], ["मीन", "Pisces", "♓"]];
// the 27 nakshatras in order; their lords repeat in the Vimshottari order Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter,
// Saturn, Mercury (Ashwini Ketu … Ashlesha Mercury, Magha Ketu …)
const NAKSHATRAS = ["अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा",
    "पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी", "हस्त", "चित्रा", "स्वाति", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा",
    "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वा भाद्रपद", "उत्तरा भाद्रपद", "रेवती"];
const ORDINALS = [["पहले", "प्रथम"], ["दूसरे", "द्वितीय"], ["तीसरे", "तृतीय"], ["चौथे", "चतुर्थ"], ["पांचवें", "पाँचवें", "पंचम"],
    ["छठे", "षष्ठ"], ["सातवें", "सप्तम"], ["आठवें", "अष्टम"], ["नौवें", "नवम"], ["दसवें", "दशम"], ["ग्यारहवें", "एकादश"], ["बारहवें", "द्वादश"]];
const LORDS = ["ketu", "venus", "sun", "moon", "mars", "rahu", "jupiter", "saturn", "mercury"];
// "कुंडली का पहला भाव" and so on, and the main karaka of each house (1 Sun, 2 Jupiter, 3 Mars, 4 Moon, 5 Jupiter,
// 6 Mars, 7 Venus, 8 Saturn, 9 Jupiter, 10 Sun, 11 Jupiter, 12 Saturn)
const BHAV = [["पहला"], ["दूसरा"], ["तीसरा"], ["चौथा"], ["पांचवां", "पाँचवाँ", "पांचवाँ"], ["छठा"], ["सातवां", "सातवाँ"],
    ["आठवां", "आठवाँ"], ["नौवां", "नौवाँ"], ["दसवां", "दसवाँ"], ["ग्यारहवां", "ग्यारहवाँ"], ["बारहवां", "बारहवाँ"]];
const KARAKA = ["sun", "jupiter", "mars", "moon", "jupiter", "mars", "venus", "saturn", "jupiter", "sun", "jupiter", "saturn"];
// the Lagna lord's mark: a small gold crown, centred at (x, y) and about 2r wide
const crown = (x, y, r) => `<g transform="translate(${x} ${y + r * 0.05}) scale(${r / 125})"><path d="M-120 40 L-120 -60 L-60 -10 L0 -90 L60 -10 L120 -60 L120 40Z" fill="#F5C542" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
  <rect x="-125" y="40" width="250" height="38" rx="8" fill="#FF9F1C" stroke="${INK}" stroke-width="10"/>${[[-120, -60], [0, -90], [120, -60]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="16" fill="#EF5B35" stroke="${INK}" stroke-width="7"/>`).join("")}</g>`;

function find(title) {
    const planets = [];
    for (const [key, p] of Object.entries(PLANETS)) {
        let at = -1;
        for (const w of p.hi) { const i = title.indexOf(w); if (i >= 0 && (at < 0 || i < at)) at = i; }
        for (const w of p.en) { const m = title.match(new RegExp(`\\b${w}\\b`)); if (m && (at < 0 || m.index < at)) at = m.index; }
        if (at >= 0) planets.push({ key, at });
    }
    planets.sort((a, b) => a.at - b.at);
    let sign = null;
    for (const [hi, en, glyph] of SIGNS) {
        const i = [title.indexOf(hi), (title.match(new RegExp(`\\b${en}\\b`)) || { index: -1 }).index].filter(x => x >= 0);
        if (i.length && (!sign || Math.min(...i) < sign.at)) sign = { glyph, at: Math.min(...i) };
    }
    // the nakshatra named first (गंडमूल later in a title does not count as मूल)
    const t = title.replace(/\u093c/g, "");
    const nak = NAKSHATRAS.map((n, i) => ({ n: i + 1, at: t.indexOf(n.replace(/\u093c/g, "")), len: n.length }))
        .filter(x => x.at >= 0).sort((a, b) => a.at - b.at || b.len - a.len)[0];
    return { planets: planets.map(p => p.key), sign, nak };
}

// the planet photos, cut out on a transparent background (Saturn's picture is wider: it holds the rings)
const PHOTO = Object.fromEntries(["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"].map(k => {
    const u = new URL(`../assets/planets/${k}.webp`, import.meta.url);
    return [k, existsSync(u) ? `data:image/webp;base64,${readFileSync(u).toString("base64")}` : null];
}));
let usedPhoto = false;
// real photos for a post: assets/stock/<slug>.jpg, with its source and licence in assets/stock/credits.json.
// mode "cover" fills the right side with the photo; mode "card" shows a tall picture (a tarot card) as a tilted card.
const STOCK_DIR = new URL("../assets/stock/", import.meta.url);
const STOCK = existsSync(new URL("credits.json", STOCK_DIR)) ? JSON.parse(readFileSync(new URL("credits.json", STOCK_DIR), "utf8")) : {};
function stockFor(slug) {
    const c = STOCK[slug], u = new URL(`${slug}.jpg`, STOCK_DIR);
    return c && existsSync(u) ? { ...c, src: `data:image/jpeg;base64,${readFileSync(u).toString("base64")}` } : null;
}
const GRADIENTS = `<defs>
  <radialGradient id="pglow"><stop offset=".7" stop-color="#a9c4ff" stop-opacity=".32"/><stop offset="1" stop-color="#a9c4ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="sglow"><stop offset=".55" stop-color="#FFC24D" stop-opacity=".6"/><stop offset="1" stop-color="#FF9F1C" stop-opacity="0"/></radialGradient>
  <radialGradient id="corona"><stop offset=".62" stop-color="#fff7da" stop-opacity=".95"/><stop offset=".72" stop-color="#FFD36B" stop-opacity=".55"/><stop offset="1" stop-color="#FFB020" stop-opacity="0"/></radialGradient>
  <radialGradient id="coma"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#d9ecff" stop-opacity=".9"/><stop offset="1" stop-color="#9cc8ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="tail"><stop offset="0" stop-color="#d9ecff" stop-opacity=".85"/><stop offset="1" stop-color="#9cc8ff" stop-opacity="0"/></linearGradient>
</defs>`;

function photoPlanet(key, x, y, r) {
    usedPhoto = true;
    if (key === "saturn") {
        // in saturn.webp the globe is 0.32 of the width across, its centre at 56% across and 60% down; the globe is drawn
        // at 0.62 of r so that, with its rings, Saturn takes about the room of the other planets
        const w = 2 * r * 0.62 / 0.32, h = w * 301 / 760;
        return `<g transform="translate(${x} ${y})"><circle r="${r * 1.35}" fill="url(#pglow)"/><image href="${PHOTO.saturn}" x="${-0.56 * w}" y="${-0.6 * h}" width="${w}" height="${h}"/></g>`;
    }
    const k = key === "sun" ? 1.16 * 1.02 : 1.02; // the Sun's picture keeps some corona round the disk
    return `<g transform="translate(${x} ${y})">${key === "sun" ? `<circle r="${r * 1.75}" fill="url(#sglow)"/>` : `<circle r="${r * 1.35}" fill="url(#pglow)"/>`}
      <image href="${PHOTO[key]}" x="${-r * k}" y="${-r * k}" width="${2 * r * k}" height="${2 * r * k}"/></g>`;
}
// Rahu as an eclipse (the dark disk with the corona round it), Ketu as a comet whose tail points at `deg` (up and to
// the right unless given) and is `len` radii long
function shadowPlanet(key, x, y, r, deg = -35, len = 3.2) {
    if (key === "rahu") return `<g transform="translate(${x} ${y})"><circle r="${r * 1.6}" fill="url(#corona)"/><circle r="${r}" fill="#05070f"/>
      <circle r="${r}" fill="none" stroke="#fff6d8" stroke-width="${Math.max(2, r * 0.04)}" opacity=".9"/></g>`;
    return `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M0 ${-r * 0.5} L${r * len} ${-r * 0.12} L${r * len} ${r * 0.12} L0 ${r * 0.5}Z" fill="url(#tail)"/>
      <circle r="${r * 0.75}" fill="url(#coma)"/><circle r="${r * 0.22}" fill="#fff"/></g>`;
}

const seed = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = n => () => ((n = Math.imul(n ^ (n >>> 15), 2246822507) ^ Math.imul(n ^ (n >>> 13), 3266489909)) >>> 0) / 4294967296;

// ---------- pieces (drawn in a -240…240 box) ----------
let uid = 0;
function face(r, mood) {
    const ex = 0.31 * r, ey = -0.08 * r, erx = 0.12 * r, ery = 0.155 * r, sw = Math.max(2.5, r * 0.035);
    const eye = x => `<ellipse cx="${x}" cy="${ey}" rx="${erx}" ry="${ery}" fill="#fff" stroke="${INK}" stroke-width="${sw}"/>
      <circle cx="${x + 0.02 * r}" cy="${ey + 0.03 * r}" r="${0.068 * r}" fill="${INK}"/><circle cx="${x + 0.045 * r}" cy="${ey}" r="${0.024 * r}" fill="#fff"/>`;
    const brows = mood === "calm"
        ? `<path d="M${-ex - erx * 0.8} ${ey - ery - 0.05 * r} L${-ex + erx * 0.8} ${ey - ery - 0.09 * r} M${ex + erx * 0.8} ${ey - ery - 0.05 * r} L${ex - erx * 0.8} ${ey - ery - 0.09 * r}" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>`
        : `<path d="M${-ex - erx * 0.8} ${ey - ery - 0.07 * r} Q${-ex} ${ey - ery - 0.15 * r} ${-ex + erx * 0.8} ${ey - ery - 0.07 * r} M${ex - erx * 0.8} ${ey - ery - 0.07 * r} Q${ex} ${ey - ery - 0.15 * r} ${ex + erx * 0.8} ${ey - ery - 0.07 * r}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>`;
    const mouth = mood === "calm"
        ? `<path d="M${-0.17 * r} ${0.22 * r} Q0 ${0.33 * r} ${0.17 * r} ${0.22 * r}" fill="none" stroke="${INK}" stroke-width="${sw * 1.2}" stroke-linecap="round"/>`
        : `<path d="M${-0.19 * r} ${0.19 * r} Q0 ${0.4 * r} ${0.19 * r} ${0.19 * r} Z" fill="#8a2a36" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return `${eye(-ex)}${eye(ex)}${brows}
      <ellipse cx="${-0.52 * r}" cy="${0.17 * r}" rx="${0.12 * r}" ry="${0.07 * r}" fill="#ff7b9c" opacity=".45"/>
      <ellipse cx="${0.52 * r}" cy="${0.17 * r}" rx="${0.12 * r}" ry="${0.07 * r}" fill="#ff7b9c" opacity=".45"/>${mouth}`;
}

function planet(key, x, y, r) {
    if (PHOTO[key]) return photoPlanet(key, x, y, r);
    if (key === "rahu" || key === "ketu") return shadowPlanet(key, x, y, r);
    const p = PLANETS[key], id = `b${++uid}`, sw = Math.max(3.5, r * 0.045);
    let back = "", inside = "", front = "";
    if (key === "sun") for (let i = 0, n = 12; i < n; i++) {
        const a = (i / n) * Math.PI * 2, a1 = a - Math.PI / n * 0.5, a2 = a + Math.PI / n * 0.5, L = i % 2 ? 1.36 : 1.52;
        back += `<path d="M${Math.cos(a1) * r * 1.03} ${Math.sin(a1) * r * 1.03} L${Math.cos(a) * r * L} ${Math.sin(a) * r * L} L${Math.cos(a2) * r * 1.03} ${Math.sin(a2) * r * 1.03}Z" fill="${i % 2 ? "#FFC24D" : "#FF9F1C"}" stroke="${INK}" stroke-width="${sw * 0.8}" stroke-linejoin="round"/>`;
    }
    if (key === "saturn") {
        const ring = d => `<g transform="rotate(-16)">${d(`stroke="${INK}" stroke-width="${r * 0.15}"`)}${d(`stroke="#F5C542" stroke-width="${r * 0.08}"`)}</g>`;
        back += ring(a => `<ellipse rx="${r * 1.66}" ry="${r * 0.44}" fill="none" ${a}/>`);
        front += ring(a => `<path d="M${-r * 1.66} 0 A${r * 1.66} ${r * 0.44} 0 0 0 ${r * 1.66} 0" fill="none" ${a}/>`);
    }
    if (key === "ketu") back += `<path d="M${r * 0.55} ${-r * 0.75} Q${r * 1.8} ${-r * 1.6} ${r * 2.15} ${-r * 1.1} Q${r * 1.55} ${-r * 0.85} ${r * 1.85} ${-r * 0.35} Q${r * 1.25} ${-r * 0.2} ${r * 0.95} ${r * 0.1}Z" fill="#d5dbff" stroke="${INK}" stroke-width="${sw * 0.8}" stroke-linejoin="round"/>`;
    if (key === "rahu") for (const [dx, dy, rr] of [[-0.9, 0.72, 0.28], [-0.5, 0.95, 0.27], [0, 1.03, 0.27], [0.5, 0.95, 0.27], [0.9, 0.7, 0.27]])
        back += `<circle cx="${dx * r}" cy="${dy * r}" r="${rr * r}" fill="#c3b1e4" stroke="${INK}" stroke-width="${sw * 0.8}"/>`;
    if (key === "moon") for (const [dx, dy, rr] of [[0.42, -0.5, 0.13], [0.6, 0.35, 0.1], [-0.55, -0.45, 0.08], [0.15, 0.62, 0.07]])
        inside += `<circle cx="${dx * r}" cy="${dy * r}" r="${rr * r}" fill="${p.shade}" opacity=".7"/>`;
    if (key === "mars") for (const [dx, dy, rr] of [[0.5, -0.45, 0.1], [-0.6, 0.45, 0.09], [0.62, 0.4, 0.07]])
        inside += `<circle cx="${dx * r}" cy="${dy * r}" r="${rr * r}" fill="${p.shade}" opacity=".65"/>`;
    if (key === "jupiter") for (const [dy, h] of [[-0.62, 0.12], [0.5, 0.14], [0.78, 0.1]])
        inside += `<rect x="${-r}" y="${dy * r}" width="${2 * r}" height="${h * r}" fill="${p.shade}" opacity=".7"/>`;
    return `<g transform="translate(${x} ${y})">${back}
      <defs><clipPath id="${id}"><circle r="${r}"/></clipPath></defs>
      <g clip-path="url(#${id})"><circle r="${r}" fill="${p.shade}"/><circle cx="${-0.1 * r}" cy="${-0.12 * r}" r="${0.97 * r}" fill="${p.body}"/>${inside}</g>
      <circle r="${r}" fill="none" stroke="${INK}" stroke-width="${sw}"/>
      <ellipse cx="${-0.38 * r}" cy="${-0.5 * r}" rx="${0.22 * r}" ry="${0.11 * r}" transform="rotate(-32 ${-0.38 * r} ${-0.5 * r})" fill="#fff" opacity=".55"/>
      ${face(r, key === "rahu" || key === "ketu" || key === "saturn" ? "calm" : "happy")}${front}</g>`;
}

const sparkle = (x, y, s, fill = "#FFE27A") => `<path transform="translate(${x} ${y})" d="M0 ${-s} Q${0.15 * s} ${-0.15 * s} ${s} 0 Q${0.15 * s} ${0.15 * s} 0 ${s} Q${-0.15 * s} ${0.15 * s} ${-s} 0 Q${-0.15 * s} ${-0.15 * s} 0 ${-s}Z" fill="${fill}"/>`;
const tag = (x, y, big, small) => `<g transform="translate(${x} ${y})"><circle r="58" fill="#F5C542" stroke="${INK}" stroke-width="4"/>
  <text y="${small ? -8 : 2}" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="${big.length > 2 ? 34 : 46}" fill="${INK}">${esc(big)}</text>
  ${small ? `<text y="30" text-anchor="middle" font-family="Mukta,sans-serif" font-weight="700" font-size="19" fill="${INK}">${esc(small)}</text>` : ""}</g>`;

function constellation(slug, box) {
    const r = rng(seed(slug)), pts = [];
    for (let i = 0; i < 5; i++) pts.push([box[0] + r() * box[2], box[1] + r() * box[3]]);
    pts.sort((a, b) => a[0] - b[0]);
    return `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="rgba(245,197,66,.75)" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>` +
        pts.map(([x, y], i) => sparkle(x, y, i % 2 ? 8 : 12, "#fff")).join("");
}

const badge = (glyph, r = 140) => `<circle r="${r}" fill="#F5C542" stroke="${INK}" stroke-width="6"/>
  <circle r="${r - 22}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="2 8" opacity=".7"/>
  <text y="6" font-size="${r * 1.1}" fill="${INK}" text-anchor="middle" dominant-baseline="central" font-family="'Segoe UI Symbol','Noto Sans Symbols 2',sans-serif">${glyph}${VS}</text>`;

// a North Indian chart, houses counted anticlockwise from the top diamond; `hi` houses are filled gold and numbered,
// or, with `on`, something sits in them: a planet key, or a function (x, y, r) that draws a mark (the Lagna lord's
// crown). With `lagna`, the word लग्न is written in the top house when that house is not lit.
function chart(s, hi = [], tilt = 0, on = null, lagna = false) {
    const T = [0, -s], R = [s, 0], B = [0, s], L = [-s, 0], C = [0, 0], TL = [-s, -s], TR = [s, -s], BR = [s, s], BL = [-s, s];
    const a = [-s / 2, -s / 2], b = [s / 2, -s / 2], c = [s / 2, s / 2], d = [-s / 2, s / 2];
    const HS = [[T, b, C, a], [TL, T, a], [TL, a, L], [L, a, C, d], [L, d, BL], [BL, d, B], [B, d, C, c], [B, c, BR], [BR, c, R], [R, c, C, b], [R, b, TR], [TR, b, T]];
    const mid = h => { const p = HS[h - 1]; return [p.reduce((x, q) => x + q[0], 0) / p.length, p.reduce((y, q) => y + q[1], 0) / p.length]; };
    const lit = hi.map(h => `<polygon points="${HS[h - 1].map(p => p.join(",")).join(" ")}" fill="#F5C542" opacity=".9"/>`).join("");
    // Something in a house: in the diamond houses at the centre, in the small triangle houses smaller and at the
    // triangle's incentre, and always kept inside the chart. Saturn's rings reach further left than right, so
    // Saturn is drawn smaller where they would not fit.
    const seat = h => {
        const p = HS[h - 1], tri = p.length === 3, side = h === 4 || h === 10;
        const k = on === "saturn" ? (tri ? 0.2 : side ? 0.28 : 0.36) : on === "ketu" ? (tri ? 0.2 : 0.27)
            : typeof on === "function" ? (tri ? 0.2 : 0.3) : (tri ? 0.24 : 0.36);
        const r = s * k, len = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]);
        let [x, y] = mid(h);
        if (tri) {
            const wa = len(p[1], p[2]), wb = len(p[0], p[2]), wc = len(p[0], p[1]), sum = wa + wb + wc;
            x = (wa * p[0][0] + wb * p[1][0] + wc * p[2][0]) / sum; y = (wa * p[0][1] + wb * p[1][1] + wc * p[2][1]) / sum;
        }
        const [el, er, et, eb] = on === "saturn" ? [2.17 * r, 1.71 * r, 0.92 * r, 0.61 * r] : [r, r, r, r];
        x = Math.min(Math.max(x, -s + el + 6), s - er - 6);
        y = Math.min(Math.max(y, -s + et + 6), s - eb - 6);
        return [x, y, r];
    };
    const put = h => {
        const [x, y, r] = seat(h);
        if (typeof on === "function") return on(x, y, r);
        // Ketu's comet: the head stays in its house and the tail points at the chart's centre, so it never leaves the chart
        if (on === "ketu") return shadowPlanet("ketu", x, y, r * 0.8, Math.atan2(-y, -x) * 180 / Math.PI, Math.min(3, 0.8 * Math.hypot(x, y) / (r * 0.8)));
        return planet(on, x, y, r);
    };
    const note = lagna && !hi.includes(1) ? `<text x="0" y="${-s * 0.5}" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="${s * 0.15}" fill="#F5C542">लग्न</text>` : "";
    const nums = note + hi.map(h => { const [x, y] = mid(h); return on ? put(h) : `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="${s * 0.2}" fill="${INK}">${h}</text>`; }).join("");
    return `<g transform="rotate(${tilt})"><rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}" rx="12" fill="#22408f" stroke="#F5C542" stroke-width="5"/>${lit}
      <g stroke="#F5C542" stroke-width="3" fill="none" opacity=".9"><path d="M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}"/><path d="M0 ${-s} L${s} 0 L0 ${s} L${-s} 0Z"/></g>${nums}</g>`;
}

const ARROW = `<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10Z" fill="#FFB020" stroke="${INK}" stroke-width="1.2"/></marker></defs>`;
const arrow = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#FFB020" stroke-width="7" stroke-linecap="round" marker-end="url(#ah)"/>`;

function lotus(fill) {
    let p = "";
    for (const [a, s] of [[-60, .8], [-30, .95], [0, 1.05], [30, .95], [60, .8]])
        p += `<path transform="rotate(${a}) scale(${s})" d="M0 0 C-48 -50 -38 -125 0 -165 C38 -125 48 -50 0 0Z" fill="${fill}" stroke="${INK}" stroke-width="5"/>`;
    return `${p}<ellipse cy="8" rx="120" ry="22" fill="#3CCBA6" stroke="${INK}" stroke-width="5"/>`;
}

// ---------- niches beyond the planets: yogas, Panchang, Tajik, Lal Kitab, rudraksha, tarot, vrats, muhurats and
// sanskars, dreams and palm lines (all drawn here; no outside pictures) ----------
const ink = (d, fill, sw = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const starPath = (n, R, r) => { let d = ""; for (let i = 0; i < 2 * n; i++) { const a = (-90 + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; d += `${i ? "L" : "M"}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)} `; } return d + "Z"; };
const heart = (x, y, s, fill = "#EF5B35") => `<g transform="translate(${x} ${y})">${ink(`M0 ${s} C${-1.3 * s} ${0.1 * s} ${-0.9 * s} ${-0.95 * s} 0 ${-0.4 * s} C${0.9 * s} ${-0.95 * s} ${1.3 * s} ${0.1 * s} 0 ${s}Z`, fill, 4)}</g>`;
const coin = (x, y, r = 26) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#F5C542" stroke="${INK}" stroke-width="4"/><circle r="${r * 0.62}" fill="none" stroke="#C98A12" stroke-width="3"/></g>`;
const flame = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${ink("M0 0 C-30 -20 -22 -62 0 -95 C22 -62 30 -20 0 0Z", "#FF8A00")}<path d="M0 -8 C-14 -18 -10 -42 0 -60 C10 -42 14 -18 0 -8Z" fill="#FFD43B"/></g>`;
const diya = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cy="-45" r="85" fill="url(#sglow)"/>${flame(0, -14)}
  ${ink("M-82 -12 Q0 78 82 -12Z", "#C8562B", 6)}<ellipse cy="-12" rx="82" ry="13" fill="#E9773F" stroke="${INK}" stroke-width="5"/>
  <path d="M-50 18 Q0 40 50 18" fill="none" stroke="#F5C542" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"/></g>`;
const kalash = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
  ${[-52, -26, 0, 26, 52].map(a => `<g transform="translate(0 -78) rotate(${a})">${ink("M0 0 C-15 -30 -9 -72 0 -98 C9 -72 15 -30 0 0Z", "#3CCBA6", 4)}</g>`).join("")}
  <circle cy="-112" r="33" fill="#8B5A2B" stroke="${INK}" stroke-width="5"/><path d="M-10 -142 Q0 -158 10 -142" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  ${ink("M-38 -70 L38 -70 L32 -52 Q95 -32 86 30 Q76 88 0 92 Q-76 88 -86 30 Q-95 -32 -32 -52Z", "#F5A623", 6)}
  <rect x="-48" y="-82" width="96" height="16" rx="7" fill="#FF9F1C" stroke="${INK}" stroke-width="5"/>
  <path d="M-82 8 Q0 32 82 8" fill="none" stroke="#EF5B35" stroke-width="10" stroke-linecap="round"/>
  ${[-50, -18, 18, 50].map(cx => `<circle cx="${cx}" cy="${cx * cx * -0.002 + 24}" r="5" fill="#FFFBF0"/>`).join("")}</g>`;
function clock(x, y, r) {
    let ticks = "";
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a), L = i % 3 ? 0.08 : 0.14; ticks += `<path d="M${c * r * (0.8 - L)} ${s * r * (0.8 - L)} L${c * r * 0.8} ${s * r * 0.8}" stroke="${INK}" stroke-width="${i % 3 ? 4 : 7}" stroke-linecap="round"/>`; }
    return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#FFFBF0" stroke="${INK}" stroke-width="7"/><circle r="${r * 0.9}" fill="none" stroke="#F5C542" stroke-width="5"/>${ticks}
      <path d="M0 0 L${-r * 0.3} ${-r * 0.36}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M0 0 L${r * 0.5} ${-r * 0.42}" stroke="#E8892B" stroke-width="7" stroke-linecap="round"/><circle r="9" fill="${INK}"/></g>`;
}
const rings = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${[[-24, 8], [24, 8]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="38" fill="none" stroke="${INK}" stroke-width="20"/><circle cx="${cx}" cy="${cy}" r="38" fill="none" stroke="#F5C542" stroke-width="11"/>`).join("")}
  ${ink("M-24 -30 L-38 -50 L-24 -62 L-10 -50Z", "#9fe7ff", 4)}</g>`;
// a moon phase drawn, lit fraction f (0 new, 1 full), lit on the right as it waxes
function phase(x, y, r, f) {
    const e = Math.abs(1 - 2 * f) * r;
    const lit = f <= 0.02 ? "" : f >= 0.98 ? `<circle r="${r}" fill="#FFF4C9"/>` : `<path d="M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${e} ${r} 0 0 ${f < 0.5 ? 0 : 1} 0 ${-r}Z" fill="#FFF4C9"/>`;
    return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#0b1a44"/>${lit}<circle r="${r}" fill="none" stroke="#F5C542" stroke-width="3.5"/></g>`;
}
const scissors = (x, y) => `<g transform="translate(${x} ${y}) rotate(-20)">${[[-1], [1]].map(([s]) => `<path d="M${-40} ${-24 * s} L${70} ${22 * s}" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M${-40} ${-24 * s} L${70} ${22 * s}" stroke="#E8EEF8" stroke-width="9" stroke-linecap="round"/>
  <circle cx="-46" cy="${-27 * s}" r="17" fill="none" stroke="${INK}" stroke-width="13"/><circle cx="-46" cy="${-27 * s}" r="17" fill="none" stroke="#EF5B35" stroke-width="7"/>`).join("")}<circle r="6" fill="${INK}"/></g>`;
const chartAt = (hi, on = null, lagna = false) => `<g transform="translate(-45 15)">${chart(160, hi, 0, on, lagna)}</g>`;
// a body in the middle with one planet either side of it (the yogas counted from the Moon or the Sun)
const flank = (mid, left, right) => `<path d="M-170 40 A175 175 0 0 1 170 40" fill="none" stroke="rgba(245,197,66,.7)" stroke-width="4" stroke-dasharray="4 12"/>
  ${planet(mid, 0, 40, 100)}${planet(left, -170, 40, 46)}${planet(right, 170, 40, 46)}
  ${[["12", -170], ["2", 170]].map(([t, x]) => `<text x="${x}" y="128" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="34" fill="#F5C542">${t}</text>`).join("")}${sparkle(-185, -165, 16)}${sparkle(180, -150, 12)}`;
// the yogas this blog has guides on, by the start of the title
const YOGA_ART = [
    [/^हर्ष, सरल और विमल योग/, () => `${chartAt([6, 8, 12])}${crown(172, -150, 52)}${sparkle(190, 160, 14)}`],
    [/^सुनफा, अनफा और दुरधरा योग/, () => flank("moon", "mars", "jupiter")],
    [/^वेशि, वासि और उभयचरी योग/, () => flank("sun", "mercury", "venus")],
    [/^अधि योग/, () => `${chartAt([6, 7, 8])}${planet("moon", 172, -150, 50)}${sparkle(190, 160, 14)}`],
    [/^अमला योग/, () => `${chartAt([10], "jupiter")}${tag(170, -170, "10", "भाव")}${sparkle(190, 165, 14)}`],
    [/^सरस्वती योग/, () => `<g transform="translate(0 150) scale(.95)">${lotus("#FFFFFF")}</g>${planet("jupiter", -105, -95, 72)}${planet("venus", 105, -95, 60)}${planet("mercury", 0, -175, 46)}${sparkle(-195, 120, 14)}${sparkle(195, 110, 12)}`],
    [/^पर्वत योग/, () => `${planet("jupiter", 95, -105, 70)}${ink("M-235 215 L-70 -70 L95 215Z", "#3b5bb8", 6)}${ink("M-40 215 L115 -5 L235 215Z", "#2a4597", 6)}
      ${ink("M-70 -70 L-112 2 L-92 -6 L-72 12 L-52 -8 L-30 0Z", "#FFFBF0", 5)}${ink("M115 -5 L86 40 L104 34 L118 48 L132 32 L146 38Z", "#FFFBF0", 5)}${sparkle(-185, -165, 16)}`],
    [/^काहल योग/, () => `${chartAt([4, 9])}${tag(170, -170, "4+9", "भाव")}${sparkle(190, 165, 14)}`],
    [/^चामर योग/, () => `<g transform="translate(-45 15)">${chart(160, [10], 0, crown, true)}</g>${planet("jupiter", 172, -150, 52)}${sparkle(190, 160, 14)}`],
    [/^वसुमती योग/, () => `${chartAt([3, 6, 10, 11])}${coin(150, -175)}${coin(196, -140)}${coin(158, -118)}${coin(186, 160, 22)}`],
    [/^महाभाग्य योग/, () => `${planet("sun", -85, -40, 100)}${planet("moon", 120, 95, 78)}${crown(125, -160, 48)}${sparkle(-190, 175, 14)}`],
    [/^शुभ और पाप कर्तरी योग/, () => `<g transform="translate(-45 15)">${chart(160, [12, 2], 0, null, true)}</g>${scissors(172, -150)}${sparkle(190, 160, 14)}`],
    [/^प्रव्रज्या योग/, () => `<g transform="translate(-45 15)">${chart(160, [1], 0, (x, y, r) => [["sun", -1, -1], ["moon", 1, -1], ["jupiter", -1, 1], ["mars", 1, 1]].map(([k, dx, dy]) => planet(k, x + dx * r * 0.62, y + dy * r * 0.62, r * 0.5)).join(""))}</g>${tag(170, -170, "4+", "ग्रह")}${sparkle(190, 165, 14)}`],
    [/^दरिद्र योग/, () => `${chartAt([11])}${tag(170, -170, "11", "भाव")}${diya(172, 165, 0.55)}`],
    [/^धर्म-कर्माधिपति योग/, () => `${chartAt([9, 10])}${tag(170, -170, "9+10", "भाव")}${crown(172, 160, 40)}`],
];

const NUMW = { "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "छः": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10, "ग्यारह": 11, "बारह": 12, "तेरह": 13, "चौदह": 14 };
// a rudraksha bead with its n mukhi (the natural lines from pole to pole); the lines on the front half are drawn
function bead(n, slug) {
    const R = 140, ry = 132, r = rng(seed(slug));
    let dots = "", lines = "";
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.9; dots += `<circle cx="${(Math.cos(a) * d * R).toFixed(1)}" cy="${(Math.sin(a) * d * ry).toFixed(1)}" r="${(3 + r() * 4).toFixed(1)}" fill="#6B3415" opacity=".45"/>`; }
    for (let k = 0; k < n; k++) {
        const phi = (k / n) * 2 * Math.PI + (n % 2 ? 0 : Math.PI / n), s = Math.sin(phi);
        if (Math.cos(phi) < -0.01) continue;
        const d = Math.abs(s) < 0.02 ? `M0 ${-ry} L0 ${ry}` : `M0 ${-ry} A${Math.abs(s) * R} ${ry} 0 0 ${s > 0 ? 1 : 0} 0 ${ry}`;
        lines += `<path d="${d}" fill="none" stroke="#4A220C" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#E7A76B" stroke-width="2.5" opacity=".6" transform="translate(4 0)"/>`;
    }
    return `<defs><radialGradient id="bd" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#E0955A"/><stop offset=".55" stop-color="#A9582A"/><stop offset="1" stop-color="#6B3415"/></radialGradient></defs>
      <g transform="translate(-25 10)"><path d="M-78 ${-ry - 88} Q-18 ${-ry - 40} 0 ${-ry} Q18 ${-ry - 40} 78 ${-ry - 88}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M-78 ${-ry - 88} Q-18 ${-ry - 40} 0 ${-ry} Q18 ${-ry - 40} 78 ${-ry - 88}" fill="none" stroke="#D62828" stroke-width="6" stroke-linecap="round"/>
      <ellipse rx="${R}" ry="${ry}" fill="url(#bd)" stroke="${INK}" stroke-width="7"/>${dots}${lines}
      <ellipse cx="${-R * 0.38}" cy="${-ry * 0.48}" rx="${R * 0.2}" ry="${ry * 0.09}" transform="rotate(-32 ${-R * 0.38} ${-ry * 0.48})" fill="#fff" opacity=".35"/>
      <ellipse cy="${-ry + 2}" rx="26" ry="11" fill="#F5C542" stroke="${INK}" stroke-width="4"/></g>`;
}

// tarot: a card with its number on top and a simple picture of our own (not any published deck's art)
const TAROT_PIC = {
    fool: () => `<circle cx="45" cy="-62" r="24" fill="#F5C542" stroke="${INK}" stroke-width="4"/>${ink("M-95 -5 L-55 -55 L-20 -10 L10 -40 L50 5 L95 -30 L95 20 L-95 20Z", "#3b5bb8", 4)}${ink("M-95 100 L-95 40 L35 58 L48 100Z", "#8B5A2B", 4)}
      ${[0, 72, 144, 216, 288].map(a => `<circle cx="${-40 + Math.cos(a * Math.PI / 180) * 11}" cy="${70 + Math.sin(a * Math.PI / 180) * 11}" r="9" fill="#FFFBF0" stroke="${INK}" stroke-width="2.5"/>`).join("")}<circle cx="-40" cy="70" r="6" fill="#F5C542"/>`,
    magician: () => `<path d="M0 -62 C-20 -88 -62 -88 -62 -62 C-62 -36 -20 -36 0 -62 C20 -88 62 -88 62 -62 C62 -36 20 -36 0 -62Z" fill="none" stroke="#F5C542" stroke-width="8"/>
      <rect x="-9" y="-22" width="18" height="120" rx="9" fill="#FFFBF0" stroke="${INK}" stroke-width="4" transform="rotate(14 0 38)"/>${sparkle(-60, 40, 14)}${sparkle(62, 60, 10, "#fff")}`,
    priestess: () => `<rect x="-88" y="-95" width="32" height="195" rx="4" fill="#0b1a44" stroke="#F5C542" stroke-width="3"/><rect x="56" y="-95" width="32" height="195" rx="4" fill="#FFFBF0" stroke="${INK}" stroke-width="3"/>
      <circle cy="0" r="40" fill="#F5C542"/><circle cx="16" cy="-8" r="36" fill="#22408f"/>`,
    empress: () => `${[...Array(12)].map((_, i) => { const a = Math.PI * (1.1 + 0.8 * i / 11); return `<circle cx="${Math.cos(a) * 62}" cy="${-30 + Math.sin(a) * 62}" r="5" fill="#F5C542"/>`; }).join("")}
      <circle cy="-10" r="34" fill="none" stroke="${INK}" stroke-width="15"/><circle cy="-10" r="34" fill="none" stroke="#FFB3CD" stroke-width="9"/>
      <path d="M0 24 L0 92 M-30 60 L30 60" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M0 24 L0 92 M-30 60 L30 60" stroke="#FFB3CD" stroke-width="8" stroke-linecap="round"/>`,
    lovers: () => `<circle cy="-70" r="26" fill="#F5C542" stroke="${INK}" stroke-width="4"/>${heart(-24, 30, 40, "#FF7B9C")}${heart(26, 36, 40, "#EF5B35")}`,
    wheel: () => `<circle r="78" fill="#F5C542" stroke="${INK}" stroke-width="6"/><circle r="60" fill="#22408f" stroke="${INK}" stroke-width="4"/>
      ${[...Array(8)].map((_, i) => `<path d="M0 0 L${Math.cos(i * Math.PI / 4) * 60} ${Math.sin(i * Math.PI / 4) * 60}" stroke="#F5C542" stroke-width="6"/>`).join("")}<circle r="16" fill="#F5C542" stroke="${INK}" stroke-width="4"/>`,
    death: () => `<path d="M-95 95 L95 95 L95 40 L-95 40Z" fill="#1b2f6e"/><circle cy="40" r="42" fill="#FFC83D" stroke="${INK}" stroke-width="4"/><rect x="-95" y="40" width="190" height="60" fill="#22408f"/>
      ${ink("M-88 40 L-88 -30 L-58 -30 L-58 40Z", "#9AA3B8", 4)}${ink("M58 40 L58 -30 L88 -30 L88 40Z", "#9AA3B8", 4)}
      ${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 15}" cy="${-62 + Math.sin(a * Math.PI / 180) * 15}" r="13" fill="#FFFBF0" stroke="${INK}" stroke-width="3"/>`).join("")}<circle cy="-62" r="8" fill="#F5C542"/>`,
    tower: () => `${ink("M-34 100 L-30 -50 L30 -50 L34 100Z", "#9AA3B8", 5)}${ink("M-42 -50 L-42 -78 L-22 -66 L0 -88 L22 -66 L42 -78 L42 -50Z", "#F5C542", 5)}
      <rect x="-12" y="-20" width="24" height="34" rx="12" fill="#FF8A00" stroke="${INK}" stroke-width="3"/>${ink("M70 -100 L35 -40 L55 -38 L20 20 L80 -52 L58 -54Z", "#FFD43B", 4)}`,
    star: () => `<g transform="translate(0 -38)">${ink(starPath(8, 56, 24), "#F5C542", 4)}</g>${[[-70, -80], [70, -82], [-78, 0], [78, 2], [-55, 52], [55, 50], [0, 40]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="${starPath(8, 14, 6)}" fill="#fff"/></g>`).join("")}
      <path d="M-92 82 Q-60 68 -30 82 T30 82 T92 82 L92 100 L-92 100Z" fill="#4FC3F7" stroke="${INK}" stroke-width="3"/>`,
    emperor: () => `${ink("M-62 100 L-62 -40 L-40 -40 L-40 -70 L40 -70 L40 -40 L62 -40 L62 100Z", "#C8562B", 5)}<g transform="translate(0 -30)">${crown(0, -2, 50)}</g><circle cx="-62" cy="-40" r="12" fill="#F5C542" stroke="${INK}" stroke-width="3"/><circle cx="62" cy="-40" r="12" fill="#F5C542" stroke="${INK}" stroke-width="3"/>`,
    hierophant: () => `<path d="M0 -92 L0 96 M-40 -60 L40 -60 M-30 -30 L30 -30 M-20 0 L20 0" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M0 -92 L0 96 M-40 -60 L40 -60 M-30 -30 L30 -30 M-20 0 L20 0" stroke="#F5C542" stroke-width="7" stroke-linecap="round"/>`,
    chariot: () => `${ink("M-80 -10 L80 -10 L64 50 L-64 50Z", "#9AA3B8", 5)}<path d="M-86 -60 Q0 -100 86 -60" fill="none" stroke="#F5C542" stroke-width="7"/>${[-50, 50].map(x => `<circle cx="${x}" cy="66" r="28" fill="#F5C542" stroke="${INK}" stroke-width="5"/><circle cx="${x}" cy="66" r="8" fill="${INK}"/>`).join("")}${sparkle(-40, -60, 9, "#fff")}${sparkle(40, -62, 9, "#fff")}`,
    strength: () => `<path d="M-52 -60 C-82 -60 -82 -20 -52 -20 C-22 -20 22 -60 52 -60 C82 -60 82 -20 52 -20 C22 -20 -22 -60 -52 -60Z" fill="none" stroke="#F5C542" stroke-width="7"/><circle cy="44" r="46" fill="#FF9F1C" stroke="${INK}" stroke-width="5"/><circle cy="44" r="30" fill="#FFD43B" stroke="${INK}" stroke-width="3"/><circle cx="-10" cy="38" r="4" fill="${INK}"/><circle cx="10" cy="38" r="4" fill="${INK}"/>`,
    hermit: () => `<path d="M-50 -80 L-50 100" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M-50 -80 L-50 100" stroke="#8B5A2B" stroke-width="6" stroke-linecap="round"/>${ink("M18 -40 L62 -40 L70 30 L10 30Z", "#FFE27A", 5)}<path d="M40 -40 L40 -70" stroke="${INK}" stroke-width="5"/><g transform="translate(40 -5)"><path d="${starPath(6, 20, 9)}" fill="#fff"/></g>`,
    justice: () => `<path d="M0 -84 L0 92 M-70 -50 L70 -50 M-34 92 L34 92" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M0 -84 L0 92 M-70 -50 L70 -50" stroke="#F5C542" stroke-width="5" stroke-linecap="round"/>${[-70, 70].map(x => `<path d="M${x} -50 L${x - 26} 10 M${x} -50 L${x + 26} 10" stroke="#F5C542" stroke-width="3"/>${ink(`M${x - 34} 10 L${x + 34} 10 Q${x} 44 ${x - 34} 10Z`, "#F5C542", 4)}`).join("")}`,
    hanged: () => `<path d="M-70 -90 L70 -90 M0 -90 L0 -50" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M-70 -90 L70 -90" stroke="#3CCBA6" stroke-width="6" stroke-linecap="round"/><circle cy="46" r="40" fill="none" stroke="#F5C542" stroke-width="10"/><circle cy="46" r="22" fill="#FFD9B8" stroke="${INK}" stroke-width="4"/>${sparkle(-60, 30, 10, "#fff")}${sparkle(60, 60, 8, "#fff")}`,
    temperance: () => `${ink("M-80 -30 L-36 -30 L-42 30 L-74 30Z", "#F5C542", 4)}${ink("M36 10 L80 10 L74 70 L42 70Z", "#F5C542", 4)}<path d="M-46 -26 Q0 -80 50 8" fill="none" stroke="#4FC3F7" stroke-width="9" stroke-linecap="round"/><circle cy="-80" r="14" fill="#FFE27A"/>`,
    devil: () => `${[-36, 36].map(x => `<circle cx="${x}" cy="40" r="26" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="${x}" cy="40" r="26" fill="none" stroke="#9AA3B8" stroke-width="6"/>`).join("")}<circle cy="40" r="20" fill="none" stroke="${INK}" stroke-width="11"/><circle cy="40" r="20" fill="none" stroke="#9AA3B8" stroke-width="5"/><g transform="translate(0 -40)">${flame(0, 0, 0.5)}</g>`,
    moon: () => `${phase(0, -40, 46, 0.3)}${ink("M-92 100 L-92 -10 L-64 -10 L-64 100Z", "#9AA3B8", 4)}${ink("M64 100 L64 -10 L92 -10 L92 100Z", "#9AA3B8", 4)}<path d="M-92 84 Q-46 70 0 84 T92 84 L92 100 L-92 100Z" fill="#4FC3F7" stroke="${INK}" stroke-width="3"/>`,
};
function tarotCard(x, y, rot, numeral, pic, w = 230) {
    const h = w * 1.6, k = w / 230;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><rect x="-115" y="-184" width="230" height="368" rx="18" fill="#FFFBF0" stroke="${INK}" stroke-width="6"/>
      <rect x="-97" y="-128" width="194" height="232" rx="10" fill="#22408f" stroke="#F5C542" stroke-width="4"/>
      <text y="-152" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',Georgia,serif" font-weight="800" font-size="36" fill="${INK}">${numeral}</text>
      <g transform="translate(0 -12)">${pic}</g>${[-30, 0, 30].map(cx => `<circle cx="${cx}" cy="146" r="6" fill="#F5C542" stroke="${INK}" stroke-width="2"/>`).join("")}</g>`;
}
const cardBack = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-115" y="-184" width="230" height="368" rx="18" fill="#1b2f6e" stroke="#F5C542" stroke-width="6"/>
  <rect x="-97" y="-166" width="194" height="332" rx="12" fill="none" stroke="rgba(245,197,66,.6)" stroke-width="3"/><g transform="translate(0 0)">${ink(starPath(8, 46, 18), "#F5C542", 4)}</g>
  ${[[-60, -110], [60, -110], [-60, 110], [60, 110]].map(([cx, cy]) => `<g transform="translate(${cx} ${cy})"><path d="${starPath(4, 14, 5)}" fill="#F5C542"/></g>`).join("")}</g>`;
const TAROT = [[/^द फूल/, "0", "fool"], [/^द मैजिशियन/, "I", "magician"], [/^द हाई प्रीस्टेस/, "II", "priestess"], [/^द एम्प्रेस/, "III", "empress"],
    [/^द लवर्स/, "VI", "lovers"], [/^व्हील ऑफ फॉर्च्यून/, "X", "wheel"], [/^डेथ टैरो/, "XIII", "death"], [/^द टावर/, "XVI", "tower"], [/^द स्टार/, "XVII", "star"],
    [/^द एम्परर/, "IV", "emperor"], [/^द हायरोफैंट/, "V", "hierophant"], [/^द चैरियट/, "VII", "chariot"], [/^स्ट्रेंथ टैरो/, "VIII", "strength"], [/^द हर्मिट/, "IX", "hermit"],
    [/^जस्टिस टैरो/, "XI", "justice"], [/^द हैंग्ड मैन/, "XII", "hanged"], [/^टेम्परेंस टैरो/, "XIV", "temperance"], [/^द डेविल/, "XV", "devil"], [/^द मून टैरो/, "XVIII", "moon"]];
// the four Minor Arcana suits: wands, cups, swords and pentacles
const SUIT = {
    wand: `<rect x="-8" y="-62" width="16" height="124" rx="8" fill="#C8862B" stroke="${INK}" stroke-width="4"/>${ink("M8 -40 C30 -52 34 -30 8 -26Z", "#3CCBA6", 3)}${ink("M-8 0 C-30 -12 -34 10 -8 14Z", "#3CCBA6", 3)}`,
    cup: `${ink("M-40 -50 L40 -50 Q40 10 0 14 Q-40 10 -40 -50Z", "#F5C542", 5)}${ink("M-6 14 L6 14 L8 44 L-8 44Z", "#F5C542", 4)}${ink("M-30 44 L30 44 L30 56 L-30 56Z", "#F5C542", 4)}`,
    sword: `${ink("M0 -66 L10 -46 L8 30 L-8 30 L-10 -46Z", "#E8EEF8", 4)}${ink("M-32 30 L32 30 L32 42 L-32 42Z", "#F5C542", 4)}<rect x="-6" y="42" width="12" height="26" rx="5" fill="#8B5A2B" stroke="${INK}" stroke-width="4"/>`,
    pentacle: `<circle r="48" fill="#F5C542" stroke="${INK}" stroke-width="5"/><circle r="38" fill="none" stroke="${INK}" stroke-width="3"/><path d="${starPath(5, 34, 13)}" fill="#FFFBF0" stroke="${INK}" stroke-width="3"/>`,
};

const VRAT_DAY = { "रविवार": "sun", "सोमवार": "moon", "मंगलवार": "mars", "बुधवार": "mercury", "गुरुवार": "jupiter", "बृहस्पतिवार": "jupiter", "शुक्रवार": "venus", "शनिवार": "saturn" };
const MUHURAT_ICON = [
    [/^विवाह/, () => rings(150, 160, 0.9)],
    [/^अन्नप्राशन/, () => `<g transform="translate(150 165)">${ink("M-54 -4 Q0 62 54 -4Z", "#C8562B", 5)}<ellipse cy="-4" rx="54" ry="12" fill="#FFF4C9" stroke="${INK}" stroke-width="4"/>
      <path d="M20 -10 L62 -52" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M20 -10 L62 -52" stroke="#E8EEF8" stroke-width="6" stroke-linecap="round"/></g>`],
    [/^भूमि पूजन/, () => `<g transform="translate(150 175)">${ink("M-62 30 Q0 -22 62 30Z", "#8B5A2B", 5)}<path d="M0 6 L0 -46" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      ${ink("M0 -30 C-34 -36 -44 -66 -40 -74 C-18 -70 -4 -54 0 -30Z", "#3CCBA6", 4)}${ink("M0 -40 C30 -48 42 -76 38 -84 C16 -80 2 -64 0 -40Z", "#3CCBA6", 4)}</g>`],
    [/^व्यापार/, () => `${coin(150, 190, 30)}${coin(150, 170, 30)}${coin(150, 150, 30)}${coin(196, 182, 22)}`],
];

const DREAM_PIC = [
    [/सांप|साँप|नाग/, () => `<path d="M-70 50 C-40 0 -10 80 20 30 S60 -40 40 -56" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M-70 50 C-40 0 -10 80 20 30 S60 -40 40 -56" fill="none" stroke="#3CCBA6" stroke-width="20" stroke-linecap="round"/><circle cx="36" cy="-58" r="4" fill="${INK}"/>`],
    [/मछली/, () => `${ink("M-60 0 C-30 -40 30 -40 50 0 C30 40 -30 40 -60 0Z", "#FF9F1C", 5)}${ink("M50 0 L80 -28 L80 28Z", "#FF9F1C", 5)}<circle cx="-34" cy="-6" r="6" fill="${INK}"/>`],
    [/हाथी/, () => `<circle cx="-46" cy="-4" r="30" fill="#B8C2D8" stroke="${INK}" stroke-width="4"/><circle cx="46" cy="-4" r="30" fill="#B8C2D8" stroke="${INK}" stroke-width="4"/><circle cy="-10" r="44" fill="#CBD3E6" stroke="${INK}" stroke-width="5"/><path d="M0 20 C0 50 -6 66 14 72" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M0 20 C0 50 -6 66 14 72" fill="none" stroke="#CBD3E6" stroke-width="11" stroke-linecap="round"/><circle cx="-16" cy="-18" r="5" fill="${INK}"/><circle cx="16" cy="-18" r="5" fill="${INK}"/>`],
    [/गाय|गौ/, () => `<path d="M-34 -40 Q-60 -70 -40 -76 M34 -40 Q60 -70 40 -76" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><ellipse cy="0" rx="40" ry="48" fill="#FFFBF0" stroke="${INK}" stroke-width="5"/><ellipse cy="30" rx="30" ry="20" fill="#FFB3CD" stroke="${INK}" stroke-width="3"/><circle cx="-16" cy="-12" r="5" fill="${INK}"/><circle cx="16" cy="-12" r="5" fill="${INK}"/>`],
    [/मंदिर/, () => `${ink("M-56 60 L-56 0 L56 0 L56 60Z", "#FFC83D", 5)}${ink("M-40 0 L0 -70 L40 0Z", "#FF9F1C", 5)}${ink("M-14 60 L-14 26 Q0 12 14 26 L14 60Z", "#8B5A2B", 4)}<path d="M0 -70 L0 -92 L18 -86 L0 -80" fill="#EF5B35" stroke="${INK}" stroke-width="3"/>`],
    [/दांत|दाँत/, () => `${ink("M-40 -40 C-40 -64 -10 -56 0 -50 C10 -56 40 -64 40 -40 C40 -10 30 10 26 50 C20 64 10 40 0 20 C-10 40 -20 64 -26 50 C-30 10 -40 -10 -40 -40Z", "#FFFBF0", 5)}<path d="M-6 -30 L6 -14 L-4 0" fill="none" stroke="${INK}" stroke-width="4"/>`],
    [/उड़/, () => `${[[-1], [1]].map(([d]) => ink(`M0 10 C${d * 20} -40 ${d * 70} -50 ${d * 86} -30 C${d * 60} -20 ${d * 50} 0 ${d * 30} 10Z`, "#FFFBF0", 5)).join("")}<ellipse cy="14" rx="16" ry="22" fill="#F5C542" stroke="${INK}" stroke-width="4"/>`],
    [/पैसा|पैसे|धन|नोट/, () => `${ink("M-70 -30 L50 -30 L50 30 L-70 30Z", "#7FD68A", 5)}<circle cx="-10" r="16" fill="none" stroke="${INK}" stroke-width="4"/>${coin(50, 40, 24)}${coin(72, 22, 20)}`],
    [/बंदर/, () => `<circle cx="-46" cy="-6" r="18" fill="#C8862B" stroke="${INK}" stroke-width="4"/><circle cx="46" cy="-6" r="18" fill="#C8862B" stroke="${INK}" stroke-width="4"/><circle r="44" fill="#A86A2C" stroke="${INK}" stroke-width="5"/><ellipse cy="12" rx="30" ry="26" fill="#FFD9B8"/><circle cx="-14" cy="-10" r="5" fill="${INK}"/><circle cx="14" cy="-10" r="5" fill="${INK}"/><path d="M-10 24 Q0 32 10 24" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`],
    [/बारिश|वर्षा/, () => `${[[-50, -20], [-16, 10], [20, -26], [52, 4], [-30, 50], [30, 46]].map(([x, y]) => ink(`M${x} ${y - 22} C${x + 8} ${y - 8} ${x + 12} ${y} ${x + 12} ${y + 6} A12 12 0 0 1 ${x - 12} ${y + 6} C${x - 12} ${y} ${x - 8} ${y - 8} ${x} ${y - 22}Z`, "#4FC3F7", 3)).join("")}`],
    [/पानी/, () => `${ink("M0 -62 C25 -25 45 0 45 22 A45 45 0 0 1 -45 22 C-45 0 -25 -25 0 -62Z", "#4FC3F7", 5)}<ellipse cx="-14" cy="12" rx="8" ry="16" fill="#fff" opacity=".7"/>`],
    [/मौत|मृत्यु/, () => `${[[-1], [1]].map(([s]) => `${ink(`M0 -6 C${s * 30} -70 ${s * 84} -50 ${s * 62} -6 C${s * 52} 10 ${s * 20} 6 0 -6Z`, "#B39DDB", 4)}${ink(`M0 2 C${s * 20} 8 ${s * 56} 22 ${s * 38} 50 C${s * 24} 64 ${s * 6} 36 0 2Z`, "#FFB3CD", 4)}`).join("")}
      <rect x="-6" y="-30" width="12" height="70" rx="6" fill="${INK}"/><path d="M-3 -30 Q-14 -50 -22 -54 M3 -30 Q14 -50 22 -54" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`],
    [/भगवान|देवी|देवता/, () => diya(0, 40, 0.62)],
    [/सोना|सोने/, () => `${ink("M-62 46 L-48 14 L-4 14 L10 46Z", "#F5C542", 5)}${ink("M-6 46 L8 14 L52 14 L66 46Z", "#F5C542", 5)}${ink("M-34 14 L-20 -18 L24 -18 L38 14Z", "#FFC83D", 5)}${sparkle(48, -40, 14, "#fff")}`],
    [/शादी|विवाह/, () => rings(0, 10, 0.85)],
    [/बच्च|शिशु/, () => [[-26, 8, -10], [26, -6, 10]].map(([x, y, rot]) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse cy="14" rx="17" ry="26" fill="#FFB3CD" stroke="${INK}" stroke-width="4"/>${[[-14, -22, 6], [-4, -27, 5], [6, -27, 4.5], [14, -22, 4], [19, -15, 3.5]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFB3CD" stroke="${INK}" stroke-width="2.5"/>`).join("")}</g>`).join("")],
    [/आग|अग्नि/, () => flame(0, 52, 0.95)],
    [/कुत्त/, () => `${ink("M-44 -34 C-74 -30 -78 20 -56 30 C-46 8 -40 -14 -36 -26Z", "#8B5A2B", 4)}${ink("M44 -34 C74 -30 78 20 56 30 C46 8 40 -14 36 -26Z", "#8B5A2B", 4)}
      <circle r="48" fill="#E9B57A" stroke="${INK}" stroke-width="5"/><ellipse cy="22" rx="26" ry="20" fill="#FFF4C9"/><circle cx="-17" cy="-8" r="6" fill="${INK}"/><circle cx="17" cy="-8" r="6" fill="${INK}"/>
      <ellipse cy="12" rx="10" ry="7" fill="${INK}"/><path d="M-12 26 Q0 34 12 26" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`],
];
function dream(pic) {
    const puffs = [[-60, 40, 62], [10, -10, 82], [95, 30, 64], [40, 82, 58], [-20, 92, 50]];
    const cloud = puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="${INK}" stroke-width="14"/>`).join("") + puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#EAF2FF"/>`).join("");
    return `${planet("moon", -150, -145, 56)}<text x="-78" y="-188" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="40" fill="#F5C542">Z</text><text x="-48" y="-214" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="28" fill="#F5C542">z</text>
      <circle cx="-108" cy="-72" r="15" fill="#EAF2FF" stroke="${INK}" stroke-width="5"/><circle cx="-86" cy="-40" r="10" fill="#EAF2FF" stroke="${INK}" stroke-width="5"/>
      <g transform="translate(30 40)">${cloud}<g transform="translate(18 34)">${pic}</g></g>${sparkle(190, -160, 14)}${sparkle(-190, 175, 12)}`;
}
// an open right hand, palm to the viewer (thumb on the left), with the life, head and heart lines; `line` is lit gold
function palmArt(line) {
    const shapes = [`<rect x="-108" y="-45" width="216" height="225" rx="70"/>`, `<rect x="-74" y="140" width="148" height="80" rx="16"/>`,
        `<rect x="-106" y="-175" width="46" height="175" rx="23"/>`, `<rect x="-54" y="-205" width="48" height="205" rx="24"/>`,
        `<rect x="0" y="-192" width="46" height="192" rx="23"/>`, `<rect x="52" y="-140" width="42" height="140" rx="21"/>`,
        `<rect x="-150" y="-30" width="50" height="150" rx="25" transform="rotate(-38 -125 45)"/>`];
    const L = { heart: "M106 20 C60 36 0 34 -52 0", head: "M-104 46 C-40 52 20 72 92 102", life: "M-104 50 C-50 72 -42 140 -52 178", fate: "M8 176 C4 120 6 60 -2 -8" };
    const draw = k => k === line
        ? `<path d="${L[k]}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="${L[k]}" fill="none" stroke="#F5C542" stroke-width="9" stroke-linecap="round"/>`
        : `<path d="${L[k]}" fill="none" stroke="#B9805A" stroke-width="5" stroke-linecap="round" opacity="${k === "fate" ? .5 : .85}"/>`;
    return `<g transform="translate(-30 0)"><g fill="#FFD9B8" stroke="${INK}" stroke-width="14">${shapes.join("")}</g><g fill="#FFD9B8">${shapes.join("")}</g>
      <rect x="-90" y="204" width="180" height="32" rx="8" fill="#FF9F1C" stroke="${INK}" stroke-width="5"/>${["fate", "life", "head", "heart"].map(draw).join("")}</g>
      <g transform="translate(160 -150)"><path d="M30 30 L70 70" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M30 30 L70 70" stroke="#8B5A2B" stroke-width="12" stroke-linecap="round"/>
      <circle r="48" fill="rgba(159,231,255,.35)" stroke="${INK}" stroke-width="12"/><circle r="48" fill="none" stroke="#F5C542" stroke-width="6"/></g>
      ${line === "heart" ? heart(178, 120, 34) : sparkle(178, 120, 18)}${sparkle(-205, -200, 12)}`;
}

// the pictures for these niches; null when the title is none of them
// Gemstones (रत्न): a faceted stone in its own colour; pearl, coral and cat's eye as smooth cabochons
const GEM = { "माणिक": ["#D8193A", "sun"], "मोती": ["pearl", "moon"], "मूंगा": ["coral", "mars"], "पन्ना": ["#1FA35F", "mercury"], "पुखराज": ["#F4C430", "jupiter"],
    "हीरा": ["#EAF7FF", "venus"], "नीलम": ["#2456D6", "saturn"], "लहसुनिया": ["cat", "ketu"] };
function gem(x, y, k, col) {
    const g = `<g transform="translate(${x} ${y}) scale(${k})">`;
    if (col === "pearl") return `${g}<circle r="95" fill="#FBF6EC" stroke="${INK}" stroke-width="6"/><circle r="95" fill="url(#pearlSheen)"/><ellipse cx="-32" cy="-38" rx="30" ry="18" fill="#fff" opacity=".9"/><defs><radialGradient id="pearlSheen" cx=".35" cy=".3"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#E9D9C2" stop-opacity=".8"/></radialGradient></defs></g>`;
    if (col === "coral" || col === "cat") {
        const fill = col === "coral" ? "#E8603C" : "#B7A15A";
        return `${g}<ellipse rx="120" ry="88" fill="${fill}" stroke="${INK}" stroke-width="6"/><ellipse cx="-38" cy="-36" rx="38" ry="18" fill="#fff" opacity=".45"/>${col === "cat" ? `<path d="M0 -84 Q-14 0 0 84" fill="none" stroke="#FFF7D6" stroke-width="10" stroke-linecap="round" opacity=".95"/>` : ""}</g>`;
    }
    const facets = "M-120 -30 L-70 -90 L70 -90 L120 -30 L0 120Z";
    return `${g}<path d="${facets}" fill="${col}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-120 -30 L120 -30 M-70 -90 L-40 -30 L0 -90 L40 -30 L70 -90 M-40 -30 L0 120 L40 -30" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" opacity=".55"/>
      <path d="M-70 -90 L-40 -30 L-120 -30Z" fill="#fff" opacity=".35"/><path d="M0 -90 L40 -30 L-40 -30Z" fill="#fff" opacity=".2"/></g>`;
}
// Mulank (अंक ज्योतिष): the number in a big gold disc beside its planet
const MULANK = ["sun", "moon", "jupiter", "rahu", "mercury", "venus", "ketu", "saturn", "mars"];
const bigNum = (x, y, n) => `<g transform="translate(${x} ${y})"><circle r="100" fill="#F5C542" stroke="${INK}" stroke-width="6"/><circle r="84" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="3 9"/><text y="6" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="120" fill="${INK}">${n}</text></g>`;
// Pancha Mahapurusha: the planet in a kendra of the chart, crowned
const MAHAPURUSH = [[/^रुचक योग/, "mars"], [/^भद्र योग/, "mercury"], [/^हंस योग/, "jupiter"], [/^मालव्य योग/, "venus"], [/^शश योग/, "saturn"]];

function nicheArt(card, title, has) {
    // run 7: Vastu rooms, varga charts, extra vrats and kathas, Navagraha mantras
    if (/^(रसोई घर|बेडरूम|पूजा घर|मुख्य द्वार|टॉयलेट|सीढ़ियों|ऑफिस|दुकान|पढ़ाई के कमरे|घर में पौधों) /.test(title)) {
        const rose = ["उ", "पू", "द", "प"].map((t, i) => { const a = -Math.PI / 2 + i * Math.PI / 2; return `<text x="${Math.cos(a) * 178}" y="${Math.sin(a) * 178}" text-anchor="middle" dominant-baseline="central" font-family="Mukta,sans-serif" font-weight="800" font-size="34" fill="#F5C542">${t}</text>`; }).join("");
        return { label: "वास्तु गाइड", svg: `<circle r="205" fill="none" stroke="rgba(245,197,66,.55)" stroke-width="3" stroke-dasharray="3 10"/>${rose}
          ${ink("M-110 120 L-110 -10 L0 -100 L110 -10 L110 120Z", "#FFF4C9", 7)}${ink("M-30 120 L-30 50 L30 50 L30 120Z", "#C8562B", 5)}${ink("M50 10 L86 10 L86 46 L50 46Z", "#4FC3F7", 4)}${ink("M-86 10 L-50 10 L-50 46 L-86 46Z", "#4FC3F7", 4)}
          <path d="M0 -150 L14 -118 L0 -126 L-14 -118Z" fill="#EF5B35" stroke="${INK}" stroke-width="3"/>${sparkle(185, -175, 14)}${sparkle(-195, 185, 11)}` };
    }
    const dv = title.match(/^\S+ कुंडली \(D(\d+)\)/);
    if (dv || /^षोडशवर्ग/.test(title)) return { label: "वर्ग कुंडली", svg: `<g transform="translate(-45 15)">${chart(160, [1])}</g>${tag(170, -170, dv ? `D${dv[1]}` : "16", dv ? "वर्ग" : "वर्ग")}${sparkle(190, 185, 14)}${sparkle(-205, -205, 12)}` };
    const VRAT2 = [[/^सोलह सोमवार/, () => `${planet("moon", 0, -95, 96)}${tag(150, 120, "16", "सोमवार")}${diya(-40, 165, 1)}`],
        [/^एकादशी/, () => `${phase(0, -80, 110, 0.85)}${tag(150, 130, "11", "तिथि")}${diya(-40, 165, 1)}`],
        [/^प्रदोष/, () => `${planet("sun", 0, 40, 120)}<rect x="-235" y="70" width="470" height="200" fill="#1b2f6e"/><path d="M-235 70 L235 70" stroke="#F5C542" stroke-width="5"/>${tag(150, -140, "13", "तिथि")}${diya(-30, 165, 1)}`],
        [/^पूर्णिमा/, () => `${phase(0, -40, 150, 1)}${tag(150, 150, "15", "तिथि")}`],
        [/^अमावस्या/, () => `${phase(0, -60, 140, 0)}${diya(-40, 165, 1.05)}${tag(150, 140, "30", "तिथि")}`],
        [/^संकष्टी/, () => `${phase(0, -80, 110, 0.6)}${tag(150, 130, "4", "चतुर्थी")}${diya(-40, 165, 1)}`],
        [/^सत्यनारायण/, () => `<g transform="translate(0 120)">${lotus("#FFB3CD")}</g>${kalash(0, -10, 1.1)}${tag(160, -150, "5", "अध्याय")}`]];
    for (const [re, draw] of VRAT2) if (re.test(title)) return { label: /^सत्यनारायण/.test(title) ? "कथा गाइड" : "व्रत गाइड", svg: `${draw()}${sparkle(-195, -170, 14)}${sparkle(195, 40, 11, "#fff")}` };
    const MANTRA = { "सूर्य": "sun", "चंद्र": "moon", "मंगल": "mars", "बुध": "mercury", "गुरु": "jupiter", "शुक्र": "venus", "शनि": "saturn", "राहु": "rahu", "केतु": "ketu" };
    const mm = title.match(/^(\S+) मंत्र/);
    if (mm && MANTRA[mm[1]]) return { label: "मंत्र गाइड", svg: `${planet(MANTRA[mm[1]], -30, -10, 140)}${tag(155, 150, "ॐ", "")}${sparkle(-200, -170, 16)}${sparkle(185, -160, 12)}` };
    if (mm && mm[1] === "नवग्रह") return { label: "मंत्र गाइड", svg: `${["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"].map((k, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 9; return planet(k, Math.cos(a) * 165, Math.sin(a) * 165, 42); }).join("")}<g>${tag(0, 0, "ॐ", "")}</g>` };
    const KOOTA = [[/^वर्ण कूट/, 1], [/^वश्य कूट/, 2], [/^तारा कूट/, 3], [/^योनि कूट/, 4], [/^ग्रह मैत्री कूट/, 5], [/^गण कूट/, 6], [/^भकूट/, 7], [/^नाड़ी/, 8]];
    for (const [re, pts] of KOOTA) if (re.test(title)) return { label: "कुंडली मिलान", svg: `${rings(-40, -10, 2.6)}${tag(150, 140, `${pts}/36`, "गुण")}${sparkle(-200, -165, 16)}${sparkle(180, -160, 12)}${sparkle(-190, 175, 10)}` };
    for (const [re, p] of MAHAPURUSH) if (re.test(title)) return { label: "महापुरुष योग", svg: `${chartAt([1, 4, 7, 10])}${planet(p, 150, 120, 78)}${crown(165, -150, 55)}${sparkle(-205, -170, 14)}` };
    const mk = title.match(/^मूलांक (\d)/);
    if (mk) { const n = +mk[1]; return { label: "अंक ज्योतिष", svg: `${bigNum(-55, -25, n)}${planet(MULANK[n - 1], 125, 125, 78)}${sparkle(-205, 160, 14)}${sparkle(190, -170, 16)}` }; }
    if (/^मूलांक और भाग्यांक/.test(title)) return { label: "अंक ज्योतिष", svg: `${bigNum(-95, -60, 1)}${bigNum(95, 85, 9)}${sparkle(170, -170, 16)}${sparkle(-200, 170, 12)}` };
    const gk = Object.keys(GEM).find(k => title.startsWith(k + " रत्न"));
    if (gk) { const [col, p] = GEM[gk]; return { label: "रत्न गाइड", svg: `${gem(-25, -10, 1.25, col)}${planet(p, 150, 140, 62)}${sparkle(-200, -165, 16)}${sparkle(185, -150, 12)}${sparkle(-190, 175, 10)}` }; }
    if (/^उपरत्न/.test(title)) return { label: "रत्न गाइड", svg: `${gem(-110, -40, 0.75, "#8E5BD6")}${gem(95, -60, 0.7, "#3FC1C9")}${gem(0, 110, 0.8, "#F08A24")}${sparkle(185, 150, 14)}${sparkle(-195, 160, 12)}` };
    if (/^असली रत्न/.test(title)) return { label: "रत्न गाइड", svg: `${gem(-40, -10, 1.15, "#2456D6")}${tag(150, 140, "✓", "असली")}${sparkle(-200, -165, 16)}${sparkle(185, -150, 12)}` };
    for (const [re, draw] of YOGA_ART) if (re.test(title)) return { label: "योग गाइड", svg: draw() };
    if (/^तिथि क्या है/.test(title)) {
        const fs = [0.06, 0.25, 0.5, 0.75, 1];
        const moons = fs.map((f, i) => { const a = (-85 + i * 85 / 4) * Math.PI / 180; return phase(-150 + 250 * Math.cos(a), 150 + 250 * Math.sin(a), 42, f); }).join("");
        return { label: "पंचांग गाइड", svg: `<path d="M-171.8 -99 A250 250 0 0 1 99 171.8" fill="none" stroke="rgba(245,197,66,.6)" stroke-width="4" stroke-dasharray="4 12"/>${planet("sun", -150, 150, 62)}${moons}${tag(150, -160, "30", "तिथि")}` };
    }
    if (/^करण क्या है/.test(title)) return { label: "पंचांग गाइड", svg: `${phase(-30, 0, 135, 0.5)}<path d="M-30 -165 L-30 165" stroke="#F5C542" stroke-width="4" stroke-dasharray="6 10"/>${tag(165, 165, "11", "करण")}${sparkle(170, -170, 16)}${sparkle(-200, 185, 12)}` };
    if (/^पंचांग के 27 योग/.test(title)) return { label: "पंचांग गाइड", svg: `${planet("sun", -90, -45, 92)}${planet("moon", 112, 88, 76)}
      <text x="20" y="14" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="80" fill="#F5C542">+</text>${tag(-150, 160, "27", "योग")}${sparkle(185, -170, 14)}` };
    if (/^ताजिक|वर्षफल/.test(title)) return { label: "वर्षफल गाइड", svg: `${ARROW}<circle cy="10" r="180" fill="none" stroke="rgba(245,197,66,.6)" stroke-width="4" stroke-dasharray="4 12"/>
      ${planet("sun", 0, 10, 100)}${arrow("M-169 -51.6 A180 180 0 0 1 61.6 -159")}${tag(165, 165, "1", "वर्ष")}${sparkle(-195, 190, 12)}` };
    if (/^लाल किताब/.test(title)) return { label: "लाल किताब", svg: `<g transform="rotate(-8)"><rect x="-116" y="-166" width="250" height="340" rx="14" fill="#FFFBF0" stroke="${INK}" stroke-width="5"/>
      <rect x="-130" y="-180" width="250" height="340" rx="14" fill="#C62828"/><rect x="-130" y="-180" width="34" height="340" rx="12" fill="#8E1B1B"/><rect x="-130" y="-180" width="250" height="340" rx="14" fill="none" stroke="${INK}" stroke-width="6"/>
      <rect x="-84" y="-160" width="190" height="300" rx="8" fill="none" stroke="#F5C542" stroke-width="4"/><g transform="translate(11 -48)">${chart(64, [1])}</g>
      <text x="11" y="92" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2','Nirmala UI',sans-serif" font-weight="800" font-size="36" fill="#F5C542">लाल किताब</text></g>${sparkle(190, -175, 14)}${sparkle(-200, 195, 12)}` };
    const rm = title.match(/^(\S+) मुखी रुद्राक्ष/), rn = rm && NUMW[rm[1]];
    if (rn) return { label: "रुद्राक्ष गाइड", svg: `${bead(rn, card.slug)}${tag(160, 165, String(rn), "मुखी")}${sparkle(175, -175, 16)}${sparkle(-205, 190, 12)}` };
    if (/^माइनर आर्काना/.test(title)) return { label: "टैरो गाइड", svg: [["wand", -150, -12], ["cup", -52, -4], ["sword", 48, 4], ["pentacle", 146, 12]].map(([s, x, rot]) =>
        `<g transform="translate(${x} ${-20 + Math.abs(rot) * 2}) rotate(${rot})"><rect x="-58" y="-92" width="116" height="184" rx="12" fill="#FFFBF0" stroke="${INK}" stroke-width="5"/><rect x="-46" y="-80" width="92" height="160" rx="8" fill="#22408f"/>${SUIT[s]}</g>`).join("") + `${tag(150, 170, "56", "कार्ड")}${sparkle(-190, -180, 14)}` };
    for (const [re, num, pic] of TAROT) if (re.test(title)) return { label: "टैरो गाइड", svg: `${cardBack(85, 5, 12)}${tarotCard(-40, 10, -6, num, TAROT_PIC[pic]())}${sparkle(190, -180, 16)}${sparkle(-205, 195, 12)}` };
    const vd = title.match(/^(\S+) व्रत/), vk = vd && VRAT_DAY[vd[1]];
    if (vk) return { label: "व्रत गाइड", svg: `${planet(vk, 0, -95, vk === "saturn" ? 74 : 96)}${diya(0, 165, 1.05)}${sparkle(-190, -160, 16)}${sparkle(190, 40, 12)}${sparkle(-185, 60, 10, "#fff")}` };
    for (const [re, icon] of MUHURAT_ICON) if (re.test(title) && has(/मुहूर्त/))
        return { label: "मुहूर्त गाइड", svg: `${clock(70, -100, 105)}${kalash(-100, 95, 0.95)}${icon()}${sparkle(-190, -175, 14)}` };
    if (/^(जनेऊ|उपनयन|कर्णवेध|मुंडन|नामकरण)/.test(title)) {
        const icon = has(/^कर्णवेध/) ? `<g transform="translate(150 -140)"><circle r="40" fill="none" stroke="${INK}" stroke-width="18"/><circle r="40" fill="none" stroke="#F5C542" stroke-width="10"/><circle cy="58" r="16" fill="#FFFBF0" stroke="${INK}" stroke-width="4"/></g>`
            : `<g transform="translate(150 -130) rotate(28)"><ellipse rx="58" ry="88" fill="none" stroke="${INK}" stroke-width="13"/><ellipse rx="58" ry="88" fill="none" stroke="#FFF4C9" stroke-width="7"/><circle cx="58" r="11" fill="#F5C542" stroke="${INK}" stroke-width="4"/></g>`;
        return { label: "संस्कार गाइड", svg: `${kalash(-75, 85, 1.05)}${diya(140, 175, 0.6)}${icon}${sparkle(-195, -175, 14)}` };
    }
    if (/^सपने में/.test(title)) { const p = DREAM_PIC.find(([re]) => re.test(title.split(":")[0])); return { label: "स्वप्न शास्त्र", svg: dream(p ? p[1]() : sparkle(0, 20, 34)) }; }
    const pl = title.match(/^(हृदय|मस्तिष्क|जीवन|भाग्य) रेखा/);
    if (pl) return { label: "हस्तरेखा गाइड", svg: palmArt({ "हृदय": "heart", "मस्तिष्क": "head", "जीवन": "life", "भाग्य": "fate" }[pl[1]]) };
    return null;
}

function art(card) {
    uid = 0; usedPhoto = false;
    const title = card.title, { planets, sign, nak } = find(title), has = re => re.test(title);
    const kind = has(/योग|दोष/) ? "योग और दोष" : "ज्योतिष गाइड";
    const niche = nicheArt(card, title, has);
    if (niche) return niche;
    // "<planet> <n> भाव में: …" → the chart with that house lit and the planet sitting in it
    const ph = title.match(/^(\S+) (\S+) भाव में/), hk = ph && Object.keys(PLANETS).find(k => PLANETS[k].hi.some(w => ph[1].startsWith(w)));
    const hn = ph && ORDINALS.findIndex(o => o.includes(ph[2])) + 1;
    if (hk && hn > 0) return { label: "ग्रह और भाव", svg: `<g transform="translate(-45 15)">${chart(160, [hn], 0, hk)}</g>${tag(170, -170, String(hn), "भाव")}${sparkle(190, 185, 14)}${sparkle(-205, -205, 12)}` };
    // "लग्नेश <n> भाव में: …" → the chart with लग्न written in the top house and a crown (the Lagna's lord) in house n
    if (ph && ph[1] === "लग्नेश" && hn > 0) return { label: "लग्नेश और भाव", svg: `<g transform="translate(-45 15)">${chart(160, [hn], 0, crown, true)}</g>${tag(170, -170, String(hn), "भाव")}${sparkle(190, 185, 14)}${sparkle(-205, -205, 12)}` };
    // "कुंडली का <n> भाव: …" → the chart with that house lit and numbered, and the house's main karaka beside it
    const bh = title.match(/^कुंडली का (\S+) भाव/), bn = bh ? BHAV.findIndex(o => o.includes(bh[1])) + 1 : 0;
    if (bn > 0) return { label: "भाव गाइड", svg: `<g transform="translate(-45 15)">${chart(160, [bn])}</g>${tag(170, -170, String(bn), "भाव")}${planet(KARAKA[bn - 1], 172, 158, 44)}${sparkle(-205, -205, 12)}` };
    if (has(/नक्षत्र|nakshatra/i) && nak) {
        const lord = LORDS[(nak.n - 1) % 9];
        return { label: "नक्षत्र गाइड", svg: `${constellation(card.slug, [-215, -215, 230, 110])}${planet("moon", -40, 55, 128)}
          ${lord === "moon" ? sparkle(150, -95, 22) : planet(lord, 150, -95, 62)}${tag(140, 165, String(nak.n), "/ 27")}${sparkle(-200, 190, 12)}` };
    }
    if (has(/लग्न|lagna|ascendant/i) && sign && !has(/उपपद|आरूढ़|चंद्र लग्न/))
        return { label: "लग्न गाइड", svg: `<g transform="translate(55 -55)">${badge(sign.glyph)}</g>
          <g transform="translate(-135 128)">${planet("sun", 0, 0, 70)}</g>
          <path d="M-235 196 Q-150 168 -60 190 Q40 214 140 186 Q190 174 230 182 L230 240 L-235 240Z" fill="#1d3a8a"/>
          <path d="M-235 196 Q-150 168 -60 190 Q40 214 140 186 Q190 174 230 182" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${sparkle(-185, -165, 16)}` };
    if (has(/महादशा/) && planets.length)
        return { label: "महादशा गाइड", svg: `<circle r="205" fill="none" stroke="rgba(245,197,66,.55)" stroke-width="3" stroke-dasharray="3 10"/>
          ${planet(planets[0], -20, -5, 135)}${tag(150, 150, String(PLANETS[planets[0]].years), "वर्ष")}${sparkle(-190, -165, 16)}` };
    if (has(/काल ?सर्प/)) {
        const d = "M-178 128 C-120 40 -60 190 10 110 S120 10 160 -45";
        return { label: "योग और दोष", svg: `<path d="${d}" fill="none" stroke="${INK}" stroke-width="54" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3CCBA6" stroke-width="42" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="#1D9A7B" stroke-width="8" stroke-dasharray="4 18" stroke-linecap="round"/>
          ${planet("ketu", -185, 135, 42)}${planet("rahu", 165, -60, 62)}${sparkle(-170, -150, 16)}${sparkle(185, 170, 12)}` };
    }
    if (has(/ग्रह ?युद्ध/)) return { label: "योग और दोष", svg: `${planet("mars", -105, 20, 92)}${planet("venus", 110, 20, 92)}
          <path d="M-12 -70 L18 -18 L-8 -14 L14 44" fill="none" stroke="${INK}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>
          <path d="M-12 -70 L18 -18 L-8 -14 L14 44" fill="none" stroke="#FFD43B" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>${sparkle(-190, -150, 14)}${sparkle(190, 160, 12)}` };
    if (has(/नीच ?भंग/)) return { label: "योग और दोष", svg: `${ARROW}${planet("jupiter", -20, 60, 120)}${arrow("M150 170 L150 -140")}
          <path d="M-200 205 L200 205" stroke="rgba(245,197,66,.5)" stroke-width="3" stroke-dasharray="4 10"/>${sparkle(-185, -160, 16)}${sparkle(70, -175, 11, "#fff")}` };
    if (has(/लक्ष्मी/)) {
        const coins = [[-150, 150], [-110, 178], [140, 160], [178, 128]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="26" fill="#F5C542" stroke="${INK}" stroke-width="4"/><circle r="15" fill="none" stroke="${INK}" stroke-width="2" opacity=".6"/></g>`).join("");
        return { label: "योग और दोष", svg: `<g transform="translate(0 110)">${lotus("#FFB3CD")}</g>${coins}${sparkle(-180, -150, 16)}${sparkle(175, -120, 12)}` };
    }
    if (has(/गंडांत|गण्डांत|गण्डान्त/)) return { label: "योग और दोष", svg: `<path d="M-215 70 Q-160 25 -105 70 T5 70 L5 200 Q5 215 -10 215 L-200 215 Q-215 215 -215 200Z" fill="#4FA3F7" stroke="${INK}" stroke-width="6"/><path d="M-185 125 q20 -14 40 0 t40 0 M-150 170 q20 -14 40 0 t40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
          <path d="M70 210 C10 170 30 100 80 70 C70 120 110 120 105 60 C150 95 175 150 150 210Z" fill="#FF8A00" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
          <path d="M95 205 C70 185 80 150 100 135 C105 160 125 165 125 140 C140 165 140 190 128 205Z" fill="#FFD43B"/>
          ${planet("moon", -10, -95, 95)}${sparkle(185, -160, 14)}` };
    if (has(/मारक/)) return { label: "ज्योतिष गाइड", svg: `<g transform="translate(-25 -10)">${chart(150, [2, 7], -5)}</g>${sparkle(185, -170, 14)}${sparkle(-190, 185, 11)}` };
    if (has(/चंद्र कुंडली|चन्द्र कुंडली/)) return { label: "ज्योतिष गाइड", svg: `<g transform="translate(-35 0)">${chart(160, [1], -4)}</g>${planet("moon", 125, -125, 72)}${sparkle(-190, 190, 12)}` };
    if (has(/दिग्बल|दिग् बल/)) {
        // Jupiter and Mercury are strong in the East, Sun and Mars in the South, Saturn in the West, Moon and Venus in the North
        const dirs = [["N", 0, -1, "moon"], ["E", 1, 0, "jupiter"], ["S", 0, 1, "sun"], ["W", -1, 0, "saturn"]];
        return { label: "ज्योतिष गाइड", svg: `<circle r="150" fill="#1b2f6e" stroke="${INK}" stroke-width="6"/><circle r="118" fill="none" stroke="rgba(245,197,66,.6)" stroke-width="2.5" stroke-dasharray="3 9"/>
          <path d="M0 -92 L18 0 L0 92 L-18 0Z" fill="#F5C542" stroke="${INK}" stroke-width="4"/><path d="M-92 0 L0 -18 L92 0 L0 18Z" fill="#fff" stroke="${INK}" stroke-width="4"/>
          ${dirs.map(([n, x, y]) => `<text x="${x * 120}" y="${y * 120}" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2'" font-weight="800" font-size="26" fill="#F5C542">${n}</text>`).join("")}
          ${dirs.map(([, x, y, k]) => planet(k, x * 188, y * 188, 34)).join("")}` };
    }
    if (has(/षड्बल|षड् बल/)) {
        const bars = [0.62, 0.85, 0.5, 0.95, 0.7, 0.8].map((h, i) => `<rect x="${-185 + i * 50}" y="${190 - h * 260}" width="36" height="${h * 260}" rx="6" fill="${i % 2 ? "#F5C542" : "#FF9F1C"}" stroke="${INK}" stroke-width="4"/>`).join("");
        return { label: "ज्योतिष गाइड", svg: `<path d="M-200 192 L120 192" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>${bars}${planet("sun", 150, -110, 68)}${sparkle(-180, -170, 14)}` };
    }
    if (has(/चलित/)) return { label: "ज्योतिष गाइड", svg: `${ARROW}<g transform="translate(-30 0)">${chart(160, [1, 12], -4)}</g>${arrow("M60 -228 Q170 -200 175 -95")}${planet("mercury", 150, 120, 58)}` };
    if (has(/सप्तमांश|D7/)) return { label: "ज्योतिष गाइड", svg: `<g transform="translate(-30 10)">${chart(150, [5], -4)}</g>${tag(150, -150, "D7")}${planet("jupiter", 150, 140, 60)}` };
    if (has(/सब लॉर्ड|उप ?स्वामी|\bKP\b/)) {
        // a nakshatra split into its nine sub lords, each slice as long as that planet's Vimshottari years (out of 120)
        const order = ["ketu", "venus", "sun", "moon", "mars", "rahu", "jupiter", "saturn", "mercury"], R = 178;
        let at = -Math.PI / 2, wedges = "";
        for (const k of order) {
            const a1 = at + PLANETS[k].years / 120 * 2 * Math.PI, big = a1 - at > Math.PI ? 1 : 0;
            wedges += `<path d="M0 0 L${Math.cos(at) * R} ${Math.sin(at) * R} A${R} ${R} 0 ${big} 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R}Z" fill="${PLANETS[k].body}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
            at = a1;
        }
        return { label: "ज्योतिष गाइड", svg: `${wedges}<circle r="58" fill="#1b2f6e" stroke="${INK}" stroke-width="5"/>
          <text text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="40" fill="#F5C542">KP</text>
          <path d="M0 -196 L-15 -224 L15 -224Z" fill="#fff" stroke="${INK}" stroke-width="4"/>${sparkle(195, 180, 14)}${sparkle(-195, -180, 12)}` };
    }
    if (has(/उपपद/)) {
        const ring = (x, y) => `<g transform="translate(${x} ${y})"><circle r="62" fill="none" stroke="${INK}" stroke-width="26"/><circle r="62" fill="none" stroke="#F5C542" stroke-width="16"/></g>`;
        return { label: "ज्योतिष गाइड", svg: `${ring(-50, 40)}${ring(50, 40)}<path d="M50 -25 l-22 -40 h44Z" fill="#9fe7ff" stroke="${INK}" stroke-width="4"/>${planet("venus", -130, -125, 55)}${sparkle(170, -160, 16)}${sparkle(-185, 175, 12)}` };
    }
    if (has(/आरूढ़|आरूढ/)) {
        const crown = `<path d="M-120 40 L-120 -60 L-60 -10 L0 -90 L60 -10 L120 -60 L120 40Z" fill="#F5C542" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
          <rect x="-125" y="40" width="250" height="38" rx="8" fill="#FF9F1C" stroke="${INK}" stroke-width="6"/>${[[-120, -60], [0, -90], [120, -60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#EF5B35" stroke="${INK}" stroke-width="4"/>`).join("")}`;
        return { label: "ज्योतिष गाइड", svg: `<g transform="translate(0 -30)">${crown}</g>${planet("sun", -120, 150, 55)}${planet("moon", 120, 150, 55)}${sparkle(185, -170, 14)}` };
    }
    if (has(/पुष्कर/)) return { label: "ज्योतिष गाइड", svg: `<g transform="translate(-30 120)">${lotus("#FFD3E4")}</g>${tag(140, -130, "D9")}${sparkle(-185, -160, 16)}${sparkle(190, 175, 12)}` };
    if (has(/भावात/)) return { label: "ज्योतिष गाइड", svg: `${ARROW}<g transform="translate(-20 0)">${chart(160, [5, 9], -4)}</g>${arrow("M-150 -60 Q-205 -200 -60 -218")}${sparkle(185, -170, 14)}` };
    if (has(/परिवर्तन/)) return { label: "योग और दोष", svg: `${ARROW}${planet("venus", -110, -70, 80)}${planet("mars", 110, 80, 80)}${arrow("M10 -130 Q150 -120 150 -20")}${arrow("M-10 140 Q-150 130 -150 30")}` };
    if (planets.length >= 2)
        return { label: kind, svg: `${planet(planets[0], -60, -55, 108)}${planet(planets[1], 105, 95, 78)}${sparkle(170, -165, 16)}${sparkle(-190, 160, 12)}` };
    if (planets.length === 1) return { label: kind, svg: `${planet(planets[0], 0, 15, 140)}${sparkle(-185, -160, 16)}${sparkle(190, 170, 12)}${sparkle(195, -130, 9, "#fff")}` };
    if (sign) return { label: has(/राशि/) ? "राशि गाइड" : kind, svg: `${badge(sign.glyph, 150)}${sparkle(-185, -160, 16)}${sparkle(180, 170, 12)}` };
    return { label: kind, svg: `<g transform="translate(-40 -30)">${chart(150, [], -5)}</g>${planet("sun", 105, 95, 80)}${sparkle(185, -175, 14)}` };
}

export function comicPoster(card, logo) {
    // the name or question goes on top, the rest under it: split at ": ", else after "? "
    const title = card.title, colon = title.indexOf(": "), ask = title.indexOf("? ");
    const [t1, t2] = colon > 0 ? [title.slice(0, colon), title.slice(colon + 2)]
        : ask > 0 ? [title.slice(0, ask + 1), title.slice(ask + 2)] : [title, ""];
    const { label, svg } = art(card);
    const stock = stockFor(card.slug);
    return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Mukta:wght@500;600;700;800&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;font-family:Mukta,'Nirmala UI',sans-serif;color:#fff;background:linear-gradient(135deg,#0b1a44 0%,#14296c 55%,#0e1f55 100%)}
.glow{position:absolute;inset:0;background:radial-gradient(380px 340px at 935px 285px,rgba(245,197,66,.30),rgba(245,197,66,0) 72%)}
.rays{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 935px 285px,rgba(255,255,255,.045) 0deg 6deg,rgba(255,255,255,0) 6deg 12deg);
  -webkit-mask-image:radial-gradient(460px 400px at 935px 285px,#000 30%,transparent 80%)}
.stars{position:absolute;inset:0;opacity:.55;background-size:300px 220px;background-image:
  radial-gradient(1.4px 1.4px at 40px 50px,#fff 50%,transparent),radial-gradient(1.1px 1.1px at 170px 140px,#fff 50%,transparent),
  radial-gradient(1.6px 1.6px at 250px 30px,rgba(245,197,66,.9) 50%,transparent),radial-gradient(1px 1px at 100px 190px,#fff 50%,transparent)}
.art{position:absolute;left:700px;top:45px;width:470px;height:470px;overflow:visible}
.card{position:absolute;left:56px;top:62px;width:626px;height:420px;background:#FFFBF0;border-radius:22px;
  box-shadow:0 26px 50px -14px rgba(0,0,0,.6);display:flex;align-items:center;padding:34px 40px 30px 54px;overflow:hidden}
.card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:10px;background:linear-gradient(#F5C542,#E8892B)}
.in{width:100%}
.label{display:inline-block;font-weight:700;font-size:23px;line-height:1;color:#A44A0B;background:#FDEBD3;border:1.5px solid #F2C38E;border-radius:999px;padding:8px 16px 6px}
.t1{font-family:'Baloo 2','Nirmala UI',sans-serif;font-weight:800;color:#0C1A45;font-size:74px;line-height:1.12;margin-top:16px}
.rule{width:70px;height:5px;border-radius:3px;background:#F5C542;margin:16px 0 14px}
.t2{font-weight:600;color:#44506e;font-size:33px;line-height:1.4}
.foot{position:absolute;left:56px;right:56px;top:520px;height:70px;display:flex;align-items:center;gap:16px}
.foot img{width:56px;height:56px;border-radius:50%;box-shadow:0 0 0 3px rgba(245,197,66,.7)}
.brand b{display:block;font-size:25px;font-weight:800;letter-spacing:.17em;line-height:1.05}
.brand span{display:block;font-size:17px;color:#F5C542;margin-top:4px;font-weight:600}
.url{margin-left:auto;font-weight:700;font-size:21px;color:rgba(255,255,255,.85);letter-spacing:.02em;text-align:right}
.photo{position:absolute;right:0;top:0;width:660px;height:630px;background-size:cover}
.shade{position:absolute;right:0;top:0;width:660px;height:630px;background:linear-gradient(90deg,#0c1c4a 0%,rgba(12,28,74,.75) 16%,rgba(12,28,74,0) 46%),linear-gradient(0deg,rgba(8,18,50,.92) 0%,rgba(8,18,50,0) 26%)}
.tcard{position:absolute;left:820px;top:40px;height:460px;transform:rotate(4deg);border-radius:16px;background:#FFFBF0;padding:10px;box-shadow:0 26px 50px -10px rgba(0,0,0,.7),0 0 0 4px #F5C542}
.tcard img{display:block;height:440px;border-radius:8px}
.url small{display:block;font-size:14px;font-weight:600;color:rgba(255,255,255,.55);margin-top:2px;letter-spacing:0}
</style></head><body>
<div class="glow"></div><div class="rays"></div><div class="stars"></div>
${stock && stock.mode === "cover" ? `<div class="photo" style="background-image:url(${stock.src});background-position:${stock.pos || "center"}"></div><div class="shade"></div>`
  : stock ? `<div class="tcard"><img src="${stock.src}" alt=""></div>` : `<svg class="art" viewBox="-240 -240 480 480">${GRADIENTS}${svg}</svg>`}
<div class="card"><div class="in"><span class="label">${esc((stock && stock.label) || label)}</span>
  <div class="t1">${esc(t1)}</div>${t2 ? `<div class="rule"></div><div class="t2">${esc(t2)}</div>` : ""}
</div></div>
<div class="foot"><img src="${logo}" alt=""><div class="brand"><b>ASTROSHRINE</b><span>Divine Guidance • Cosmic Wisdom</span></div>
  <div class="url">www.astroshrine.in${stock ? `<small>चित्र: ${esc(stock.credit)}</small>` : usedPhoto ? "<small>ग्रहों के चित्र: NASA</small>" : ""}</div></div>
<script>
document.fonts.ready.then(() => {
  const box = document.querySelector(".card"), inner = document.querySelector(".in");
  const t1 = document.querySelector(".t1"), t2 = document.querySelector(".t2");
  let s = 74;
  const lines = () => Math.round(t1.offsetHeight / parseFloat(getComputedStyle(t1).lineHeight));
  // a short name such as "चंद्रमा सातवें भाव में" stays on one line rather than leaving one word below
  while ([...t1.textContent].length <= 26 && lines() > 1 && s > 56) { s -= 2; t1.style.fontSize = s + "px"; }
  while (inner.offsetHeight > box.clientHeight - 64 && s > 30) { s -= 2; t1.style.fontSize = s + "px"; if (t2) t2.style.fontSize = Math.max(22, Math.round(s * .45)) + "px"; }
  document.body.dataset.ready = "1";
});
</script></body></html>`;
}
