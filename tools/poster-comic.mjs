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

function art(card) {
    uid = 0; usedPhoto = false;
    const title = card.title, { planets, sign, nak } = find(title), has = re => re.test(title);
    const kind = has(/योग|दोष/) ? "योग और दोष" : "ज्योतिष गाइड";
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
.url small{display:block;font-size:14px;font-weight:600;color:rgba(255,255,255,.55);margin-top:2px;letter-spacing:0}
</style></head><body>
<div class="glow"></div><div class="rays"></div><div class="stars"></div>
<svg class="art" viewBox="-240 -240 480 480">${GRADIENTS}${svg}</svg>
<div class="card"><div class="in"><span class="label">${esc(label)}</span>
  <div class="t1">${esc(t1)}</div>${t2 ? `<div class="rule"></div><div class="t2">${esc(t2)}</div>` : ""}
</div></div>
<div class="foot"><img src="${logo}" alt=""><div class="brand"><b>ASTROSHRINE</b><span>Divine Guidance • Cosmic Wisdom</span></div>
  <div class="url">www.astroshrine.in${usedPhoto ? "<small>ग्रहों के चित्र: NASA</small>" : ""}</div></div>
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
