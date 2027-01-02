// Images for the service pages (tools/make-service-pages.mjs): photos from the puja pages, real app screens, and
// diagrams drawn here as SVG (written to assets/services/). Each page gets its figures after the body section whose
// index is `after` (0 = after the first section).

const C = { ink: "#000000", gold: "#FF6200", goldD: "#FFC72C", sindoor: "#FF6200", bhasma: "#FFFFFF", line: "#E4E4E4", bilva: "#2E6B3C", muted: "#555555", paper: "#FFFFFF" };
const FONT = "Mukta, 'Segoe UI', Arial, sans-serif";
const svg = (w, h, title, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" font-family="${FONT}">
<title>${title}</title>
<rect width="${w}" height="${h}" rx="24" fill="${C.bhasma}"/>
${inner}
</svg>
`;
const t = (x, y, s, { size = 14, fill = C.ink, weight = 400, anchor = "middle" } = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`;
const pol = (cx, cy, r, deg) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
const f1 = n => Math.round(n * 10) / 10;

// ─── North Indian kundli: houses 1-12 with their main themes ──────────────────────────
const northChart = (() => {
    const o = 40, s = 400; // chart square from (40,60), size 400
    const X = x => o + x, Y = y => 60 + y;
    const at = { 1: [200, 110], 2: [100, 45], 3: [45, 100], 4: [110, 200], 5: [45, 300], 6: [100, 355], 7: [200, 290], 8: [300, 355], 9: [355, 300], 10: [290, 200], 11: [355, 100], 12: [300, 45] };
    const theme = { 1: "Self, body", 2: "Wealth", 3: "Courage", 4: "Home, mother", 5: "Children", 6: "Health, rivals", 7: "Marriage", 8: "Longevity", 9: "Fortune", 10: "Career", 11: "Gains", 12: "Expenses" };
    const big = [1, 4, 7, 10];
    return svg(480, 500, "North Indian kundli: the twelve houses and what each is about", `
${t(240, 38, "The 12 houses of a North Indian kundli", { size: 18, weight: 700 })}
<rect x="${X(0)}" y="${Y(0)}" width="${s}" height="${s}" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/>
<path d="M${X(0)} ${Y(0)}L${X(s)} ${Y(s)}M${X(s)} ${Y(0)}L${X(0)} ${Y(s)}M${X(200)} ${Y(0)}L${X(s)} ${Y(200)}L${X(200)} ${Y(s)}L${X(0)} ${Y(200)}Z" fill="none" stroke="${C.ink}" stroke-width="1.5"/>
<path d="M${X(200)} ${Y(0)}L${X(300)} ${Y(100)}L${X(200)} ${Y(200)}L${X(100)} ${Y(100)}Z" fill="${C.gold}" fill-opacity=".18"/>
${Object.entries(at).map(([h, [x, y]]) => t(X(x), Y(y) - (big.includes(+h) ? 6 : 2), h, { size: big.includes(+h) ? 24 : 16, weight: 700, fill: +h === 1 ? C.sindoor : C.ink }) + t(X(x), Y(y) + (big.includes(+h) ? 16 : 13), theme[h], { size: big.includes(+h) ? 13 : 10.5, fill: C.muted })).join("\n")}
${t(240, 484, "House 1 (top centre) is the lagna, the sign rising at birth; the houses run anticlockwise.", { size: 12.5, fill: C.muted })}
`);
})();

// ─── how a chart is read: the usual order ─────────────────────────────────────────────
const readingOrder = (() => {
    const steps = [["Lagna", "the rising sign"], ["Houses", "12 areas of life"], ["Planets", "where each sits"], ["Yogas", "key combinations"], ["Dasha", "which period runs"], ["Transits", "today's sky"], ["D9 / D10", "marriage, career"]];
    const pos = (i) => i < 4 ? [70 + i * 150, 110] : [145 + (i - 4) * 150, 230];
    return svg(660, 300, "The usual order in which an astrologer reads a kundli", `
${t(330, 44, "The usual order of a chart reading", { size: 18, weight: 700 })}
${steps.map((_, i) => i < steps.length - 1 ? (() => { const [x1, y1] = pos(i), [x2, y2] = pos(i + 1); return i === 3 ? `<path d="M${x1} ${y1 + 34}C${x1} ${y1 + 80} ${x2} ${y2 - 80} ${x2} ${y2 - 34}" fill="none" stroke="${C.goldD}" stroke-width="2" stroke-dasharray="4 4"/>` : `<path d="M${x1 + 62} ${y1}L${x2 - 62} ${y2}" stroke="${C.goldD}" stroke-width="2"/><path d="M${x2 - 70} ${y2 - 5}L${x2 - 62} ${y2}L${x2 - 70} ${y2 + 5}" fill="none" stroke="${C.goldD}" stroke-width="2"/>`; })() : "").join("\n")}
${steps.map(([a, b], i) => { const [x, y] = pos(i); return `<rect x="${x - 60}" y="${y - 32}" width="120" height="64" rx="16" fill="${i === 0 ? C.ink : C.paper}" stroke="${C.ink}" stroke-opacity=".25"/>` + t(x - 44, y - 12, i + 1, { size: 12, fill: i === 0 ? C.gold : C.sindoor, weight: 700, anchor: "start" }) + t(x, y + 3, a, { size: 17, weight: 700, fill: i === 0 ? "#fff" : C.ink }) + t(x, y + 21, b, { size: 11.5, fill: i === 0 ? C.line : C.muted }); }).join("\n")}
${t(330, 290, "Astrologers differ in how much weight each step gets; this is the common sequence.", { size: 12.5, fill: C.muted })}
`);
})();

// ─── Moon's house counted from your rashi: the classical day rating ───────────────────
const moonHouses = (() => {
    const R = ["F", "M", "F", "T", "M", "F", "F", "T", "M", "F", "F", "T"]; // as on the horoscope pages (rashifal.js)
    const col = { F: C.bilva, M: C.goldD, T: C.sindoor };
    const cx = 250, cy = 250, r1 = 200, r0 = 110;
    const seg = i => {
        const a0 = i * 30 - 15, a1 = a0 + 30;
        const [x1, y1] = pol(cx, cy, r1, a0), [x2, y2] = pol(cx, cy, r1, a1), [x3, y3] = pol(cx, cy, r0, a1), [x4, y4] = pol(cx, cy, r0, a0);
        const [lx, ly] = pol(cx, cy, (r0 + r1) / 2, a0 + 15);
        return `<path d="M${f1(x1)} ${f1(y1)}A${r1} ${r1} 0 0 1 ${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}A${r0} ${r0} 0 0 0 ${f1(x4)} ${f1(y4)}Z" fill="${col[R[i]]}" fill-opacity=".85" stroke="${C.bhasma}" stroke-width="3"/>` + t(f1(lx), f1(ly) + 7, i + 1, { size: 20, weight: 700, fill: "#fff" });
    };
    return svg(500, 560, "The Moon's house counted from your rashi, and how a day is traditionally rated", `
${t(250, 32, "Where is the Moon today, counted from your rashi?", { size: 17, weight: 700 })}
<g transform="translate(0,20)">${Array.from({ length: 12 }, (_, i) => seg(i)).join("\n")}
<circle cx="${cx}" cy="${cy}" r="${r0 - 6}" fill="${C.paper}"/>
${t(cx, cy - 8, "1 = your own", { size: 15, weight: 700 })}${t(cx, cy + 14, "rashi; count on", { size: 15, weight: 700 })}${t(cx, cy + 36, "in zodiac order", { size: 13, fill: C.muted })}</g>
${[["F", "Favourable"], ["M", "Mixed"], ["T", "Take care"]].map(([k, n], i) => `<rect x="${70 + i * 130}" y="500" width="16" height="16" rx="4" fill="${col[k]}"/>` + t(92 + i * 130, 513, n, { size: 14, anchor: "start" })).join("")}
${t(250, 548, "Classical gochar teaching; sources differ on some houses.", { size: 12.5, fill: C.muted })}
`);
})();

// ─── Numerology: Mulank and Bhagyank, worked for 14-08-1992 ───────────────────────────
const numerologyCalc = svg(620, 320, "Working out Mulank and Bhagyank for the date 14 August 1992", `
${t(310, 42, "Worked example: born 14-08-1992", { size: 18, weight: 700 })}
<rect x="30" y="70" width="270" height="200" rx="18" fill="${C.paper}" stroke="${C.line}" stroke-width="2"/>
${t(165, 104, "Mulank (psychic number)", { size: 15, weight: 700, fill: C.sindoor })}
${t(165, 132, "Day of birth only", { size: 13, fill: C.muted })}
${t(165, 182, "1 + 4 = 5", { size: 30, weight: 700 })}
${t(165, 236, "Mulank 5", { size: 18, weight: 700, fill: C.bilva })}
<rect x="320" y="70" width="270" height="200" rx="18" fill="${C.paper}" stroke="${C.line}" stroke-width="2"/>
${t(455, 104, "Bhagyank (destiny number)", { size: 15, weight: 700, fill: C.sindoor })}
${t(455, 132, "Every digit of the date", { size: 13, fill: C.muted })}
${t(455, 172, "1+4+0+8+1+9+9+2 = 34", { size: 20, weight: 700 })}
${t(455, 204, "3 + 4 = 7", { size: 22, weight: 700 })}
${t(455, 236, "Bhagyank 7", { size: 18, weight: 700, fill: C.bilva })}
${t(310, 302, "Keep adding the digits until one digit is left. Schools differ on master numbers like 11 and 22.", { size: 12.5, fill: C.muted })}
`);

// ─── Lo Shu grid for 14-08-1992 ──────────────────────────────────────────────────────
const loShu = (() => {
    const layout = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
    const counts = {};
    for (const d of "14081992") if (d !== "0") counts[d] = (counts[d] || 0) + 1;
    return svg(480, 480, "Lo Shu grid for the date 14 August 1992: digits 1, 2, 4, 8 and 9 present, 3, 5, 6 and 7 missing", `
${t(240, 40, "Lo Shu grid for 14-08-1992", { size: 18, weight: 700 })}
${layout.flatMap((row, r) => row.map((n, c) => {
        const x = 75 + c * 110, y = 70 + r * 110, k = counts[n] || 0;
        return `<rect x="${x}" y="${y}" width="104" height="104" rx="14" fill="${k ? C.paper : C.line}" stroke="${k ? C.goldD : C.line}" stroke-width="2"/>` +
            t(x + 14, y + 22, n, { size: 12, fill: C.muted, anchor: "start" }) +
            t(x + 52, y + 66, k ? String(n).repeat(k) : "–", { size: k ? 30 : 24, weight: 700, fill: k ? C.ink : C.muted });
    })).join("\n")}
${t(240, 418, "Present: 1 (twice), 2, 4, 8, 9 (twice). Missing: 3, 5, 6, 7.", { size: 14 })}
${t(240, 446, "Zeros are left out. Some numerologists also add the Mulank and Bhagyank.", { size: 12.5, fill: C.muted })}
`);
})();

// ─── Palmistry: hand outline with the four main lines and the mounts ─────────────────
const palm = svg(520, 660, "A palm with the heart, head, life and fate lines and the mounts under each finger", `
${t(260, 38, "The four main lines and the mounts", { size: 18, weight: 700 })}
<g transform="translate(70,60)">
<path d="M70 250 L70 120 Q70 100 88 100 Q106 100 106 120 L106 210 L112 210 L112 50 Q112 30 132 30 Q152 30 152 50 L152 200 L160 200 L160 30 Q160 10 180 10 Q200 10 200 30 L200 200 L208 200 L208 50 Q208 30 228 30 Q248 30 248 50 L248 215 L256 220 L256 95 Q256 77 273 77 Q290 77 290 95 L290 300 Q292 330 290 360 Q280 440 220 480 L120 480 Q60 440 40 380 Q30 340 10 300 Q -2 278 8 266 Q22 252 44 270 L70 300 Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M288 268 Q240 236 196 250 Q160 262 120 240" fill="none" stroke="#C0392B" stroke-width="4" stroke-linecap="round"/>
<path d="M82 300 Q150 300 196 316 Q232 330 262 352" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
<path d="M86 304 Q60 360 84 420 Q100 456 130 474" fill="none" stroke="${C.bilva}" stroke-width="4" stroke-linecap="round"/>
<path d="M190 474 Q186 380 182 250" fill="none" stroke="${C.goldD}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 0"/>
${t(130, 222, "Jupiter", { size: 11.5, fill: C.muted })}${t(180, 222, "Saturn", { size: 11.5, fill: C.muted })}${t(229, 230, "Sun", { size: 11.5, fill: C.muted })}${t(272, 222, "Mercury", { size: 10.5, fill: C.muted })}${t(112, 400, "Venus", { size: 12, fill: C.muted })}
</g>
${[["#C0392B", "Heart line: emotional style"], [C.ink, "Head line: thinking style"], [C.bilva, "Life line: vitality, life changes (not lifespan)"], [C.goldD, "Fate line: direction; often absent"]].map(([c, s], i) => `<line x1="120" y1="${560 + i * 24}" x2="144" y2="${560 + i * 24}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` + t(154, 565 + i * 24, s, { size: 13, anchor: "start" })).join("")}
`);

// ─── Palmistry: the four hand types ───────────────────────────────────────────────────
const handTypes = (() => {
    const hand = (x, palmW, palmH, finger, label, note) => {
        const y0 = 90, fw = (palmW - 12) / 4;
        const fingers = [0.85, 1, 0.92, 0.72].map((k, i) => `<rect x="${x + 4 + i * (fw + 1.3)}" y="${y0 + 130 - palmH / 2 - finger * k}" width="${fw - 2}" height="${finger * k + 10}" rx="${fw / 2 - 1}" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/>`).join("");
        return fingers + `<rect x="${x}" y="${y0 + 130 - palmH / 2}" width="${palmW}" height="${palmH}" rx="14" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/>` +
            `<rect x="${x - 22}" y="${y0 + 130}" width="26" height="${palmH / 2.4}" rx="13" transform="rotate(-25 ${x} ${y0 + 130})" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/>` +
            t(x + palmW / 2, 330, label, { size: 16, weight: 700 }) + t(x + palmW / 2, 350, note, { size: 11.5, fill: C.muted });
    };
    return svg(640, 380, "The four hand types used in palmistry: earth, air, water and fire", `
${t(320, 40, "Four common hand types", { size: 18, weight: 700 })}
${hand(50, 100, 100, 50, "Earth", "square palm, short fingers")}
${hand(200, 100, 100, 80, "Air", "square palm, long fingers")}
${hand(350, 86, 140, 80, "Water", "long palm, long fingers")}
${hand(500, 86, 140, 50, "Fire", "long palm, short fingers")}
${t(320, 372, "Names and boundaries vary between palmistry traditions.", { size: 12.5, fill: C.muted })}
`);
})();

// ─── Vastu: the 16-zone chakra ────────────────────────────────────────────────────────
const vastuChakra = (() => {
    const Z = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    const theme = ["Money", "Health", "Clarity", "Fun", "Social", "Churning", "Cash flow", "Strength", "Fame, rest", "Disposal", "Relations", "Savings", "Gains", "Detox", "Support", "Attraction"];
    const el = i => [C.ink, C.bilva, C.sindoor, C.goldD][Math.floor(((i + 2) % 16) / 4)];
    const cx = 270, cy = 290, r = 220, ri = 60;
    return svg(540, 580, "The 16-zone Vastu chakra with the theme of each direction", `
${t(270, 40, "The 16 zones of the Vastu chakra", { size: 18, weight: 700 })}
${Z.map((z, i) => {
        const a0 = i * 22.5 - 11.25, a1 = a0 + 22.5;
        const [x1, y1] = pol(cx, cy, r, a0), [x2, y2] = pol(cx, cy, r, a1), [x3, y3] = pol(cx, cy, ri, a1), [x4, y4] = pol(cx, cy, ri, a0);
        const [lx, ly] = pol(cx, cy, r - 34, a0 + 11.25), [tx, ty] = pol(cx, cy, r - 70, a0 + 11.25);
        return `<path d="M${f1(x1)} ${f1(y1)}A${r} ${r} 0 0 1 ${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}A${ri} ${ri} 0 0 0 ${f1(x4)} ${f1(y4)}Z" fill="${el(i)}" fill-opacity="${i % 2 ? .12 : .2}" stroke="${C.paper}" stroke-width="2"/>` +
            t(f1(lx), f1(ly) + 5, z, { size: z.length > 2 ? 13 : 16, weight: 700 }) + t(f1(tx), f1(ty) + 4, theme[i], { size: 10, fill: C.muted });
    }).join("\n")}
<circle cx="${cx}" cy="${cy}" r="${ri - 4}" fill="${C.paper}"/>
${t(cx, cy - 2, "Brahmasthan", { size: 12, weight: 700 })}${t(cx, cy + 14, "centre", { size: 11, fill: C.muted })}
${t(270, 548, "Zone themes follow one common Vastu tradition; consultants may describe them differently.", { size: 12.5, fill: C.muted })}
`);
})();

// ─── Panchang: the five angas ─────────────────────────────────────────────────────────
const fiveAngas = (() => {
    const A = [["Tithi", "lunar day", "Sun–Moon angle"], ["Vaar", "weekday", "from sunrise"], ["Nakshatra", "Moon's star", "27 in all"], ["Yoga", "Sun + Moon", "27 in all"], ["Karana", "half a tithi", "11 in all"]];
    const cx = 300, cy = 290;
    return svg(600, 560, "The five angas of a panchang: tithi, vaar, nakshatra, yoga and karana", `
${t(300, 40, "Pancha + anga: the five limbs of the day", { size: 18, weight: 700 })}
${A.map((_, i) => { const [x, y] = pol(cx, cy, 165, i * 72); return `<line x1="${cx}" y1="${cy}" x2="${f1(x)}" y2="${f1(y)}" stroke="${C.goldD}" stroke-width="2"/>`; }).join("")}
<circle cx="${cx}" cy="${cy}" r="70" fill="${C.ink}"/>
${t(cx, cy + 2, "Panchang", { size: 20, weight: 700, fill: C.gold })}${t(cx, cy + 22, "पंचांग", { size: 15, fill: "#fff" })}
${A.map(([a, b, c], i) => { const [x, y] = pol(cx, cy, 165, i * 72); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="58" fill="${C.paper}" stroke="${C.goldD}" stroke-width="2"/>` + t(f1(x), f1(y) - 6, a, { size: 17, weight: 700 }) + t(f1(x), f1(y) + 13, b, { size: 12, fill: C.sindoor }) + t(f1(x), f1(y) + 29, c, { size: 11, fill: C.muted }); }).join("\n")}
${t(300, 544, "All five change through the day, so a panchang gives the time each one ends.", { size: 12.5, fill: C.muted })}
`);
})();

// ─── Rahu Kaal: which eighth of the daytime, by weekday ──────────────────────────────
const rahuKaal = (() => {
    const days = [["Sunday", 8], ["Monday", 2], ["Tuesday", 7], ["Wednesday", 5], ["Thursday", 6], ["Friday", 4], ["Saturday", 3]];
    const x0 = 130, w = 430, seg = w / 8;
    return svg(600, 420, "Rahu Kaal by weekday: the daytime from sunrise to sunset is split into eight parts", `
${t(300, 40, "Rahu Kaal: one eighth of the daytime, by weekday", { size: 18, weight: 700 })}
${t(x0, 74, "Sunrise", { size: 12, fill: C.muted, anchor: "start" })}${t(x0 + w, 74, "Sunset", { size: 12, fill: C.muted, anchor: "end" })}
${days.map(([d, k], r) => { const y = 88 + r * 40; return t(x0 - 14, y + 20, d, { size: 14, anchor: "end" }) + Array.from({ length: 8 }, (_, j) => `<rect x="${f1(x0 + j * seg + 1)}" y="${y}" width="${f1(seg - 2)}" height="28" rx="6" fill="${j + 1 === k ? C.sindoor : C.line}"/>` + (j + 1 === k ? t(f1(x0 + j * seg + seg / 2), y + 19, k, { size: 13, weight: 700, fill: "#fff" }) : "")).join(""); }).join("\n")}
${t(300, 384, "With a 6 AM sunrise and 6 PM sunset each part is 90 minutes (Monday: 7:30–9:00 AM).", { size: 12.5, fill: C.muted })}
${t(300, 404, "Real times shift with your city's sunrise and sunset; the Panchang page works them out.", { size: 12.5, fill: C.muted })}
`);
})();

// ─── 36 gunas: the points of each koota ───────────────────────────────────────────────
const gunaPoints = (() => {
    const K = ["Varna", "Vashya", "Tara", "Yoni", "Graha Maitri", "Gana", "Bhakoot", "Nadi"];
    const x0 = 150, unit = 50;
    return svg(600, 440, "The eight kootas of Guna Milan and their points out of 36", `
${t(300, 40, "Where the 36 gunas come from", { size: 18, weight: 700 })}
${K.map((k, i) => { const y = 64 + i * 41, n = i + 1, big = n >= 6; return t(x0 - 14, y + 20, k, { size: 14, anchor: "end", weight: big ? 700 : 400 }) + `<rect x="${x0}" y="${y}" width="${n * unit}" height="29" rx="7" fill="${big ? C.sindoor : C.goldD}"/>` + t(x0 + n * unit - 16, y + 20, n, { size: 15, weight: 700, fill: "#fff" }); }).join("\n")}
${t(300, 414, "Gana, Bhakoot and Nadi together hold 21 of the 36 points.", { size: 13.5, fill: C.muted })}
`);
})();

// ─── Tarot: a three-card spread, and the four suits ──────────────────────────────────
const star = (cx, cy, r, n = 8) => `<path d="M${Array.from({ length: n * 2 }, (_, i) => pol(cx, cy, i % 2 ? r * 0.45 : r, i * 180 / n).map(f1).join(" ")).join("L")}Z" fill="${C.goldD}"/>`;
const tarotCard = (x, y, num, name, art) => `<rect x="${x}" y="${y}" width="140" height="226" rx="14" fill="${C.paper}" stroke="${C.ink}" stroke-width="2"/><rect x="${x + 12}" y="${y + 36}" width="116" height="146" rx="8" fill="#F5F5F5"/>` + t(x + 70, y + 26, num, { size: 15, weight: 700 }) + art(x + 70, y + 109) + t(x + 70, y + 209, name, { size: 16, weight: 700 });
const tarotSpread = svg(620, 360, "A three-card tarot spread: what was, what is, and the next step", `
${t(310, 38, "A three-card spread", { size: 18, weight: 700 })}
${tarotCard(50, 62, "XVIII", "The Moon", (x, y) => `<circle cx="${x}" cy="${y - 14}" r="34" fill="${C.goldD}"/><circle cx="${x + 15}" cy="${y - 22}" r="29" fill="#F5F5F5"/><path d="M${x - 46} ${y + 48}q11 -12 23 0t23 0t23 0t23 0" fill="none" stroke="${C.ink}" stroke-width="2"/>`)}
${tarotCard(240, 62, "XVII", "The Star", (x, y) => star(x, y - 14, 38) + [[-38, 26], [-14, 44], [16, 44], [40, 26]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="3.5" fill="${C.ink}"/>`).join(""))}
${tarotCard(430, 62, "XIX", "The Sun", (x, y) => Array.from({ length: 12 }, (_, i) => { const [a, b] = pol(x, y, 38, i * 30), [c, d] = pol(x, y, 52, i * 30); return `<path d="M${f1(a)} ${f1(b)}L${f1(c)} ${f1(d)}" stroke="${C.ink}" stroke-width="2"/>`; }).join("") + `<circle cx="${x}" cy="${y}" r="30" fill="${C.goldD}"/>`)}
${[["What was", 120], ["What is", 310], ["Next step", 500]].map(([s, x]) => t(x, 318, s, { size: 16, weight: 700, fill: C.sindoor })).join("")}
${t(310, 346, "An example layout. Readers use many others.", { size: 12.5, fill: C.muted })}
`);
const tarotSuits = (() => {
    const L = `fill="none" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
    const suits = [
        ["Cups", "Feelings, love", x => `<path d="M${x - 26} 92h52v14a26 26 0 0 1-52 0zM${x} 132v28M${x - 18} 160h36" ${L}/>`],
        ["Wands", "Energy, work", x => `<path d="M${x - 16} 162L${x + 16} 88M${x - 2} 128q-20 -2 -22 -18q18 0 22 18M${x + 5} 112q18 2 24 -12q-16 -6 -24 12" ${L}/>`],
        ["Swords", "Thought, conflict", x => `<path d="M${x} 86l7 12v44h-14v-44zM${x - 20} 142h40M${x} 142v20" ${L}/>`],
        ["Pentacles", "Money, body, home", x => `<circle cx="${x}" cy="125" r="36" ${L}/><path d="M${[0, 2, 4, 1, 3].map(i => pol(x, 125, 26, i * 72).map(f1).join(" ")).join("L")}Z" ${L}/>`],
    ];
    return svg(660, 270, "The four tarot suits: Cups, Wands, Swords and Pentacles", `
${t(330, 40, "The four suits of the Minor Arcana", { size: 18, weight: 700 })}
${suits.map(([n, d, art], i) => { const x = 90 + i * 160; return `<rect x="${x - 72}" y="62" width="144" height="180" rx="16" fill="${C.paper}" stroke="${C.line}" stroke-width="2"/>${art(x)}` + t(x, 200, n, { size: 17, weight: 700 }) + t(x, 223, d, { size: 13, fill: C.muted }); }).join("\n")}
`);
})();

export const SVGS = { "tarot-spread": tarotSpread, "tarot-suits": tarotSuits, "guna-points": gunaPoints, "north-chart": northChart, "reading-order": readingOrder, "moon-houses": moonHouses, "numerology-calc": numerologyCalc, "lo-shu": loShu, palm, "hand-types": handTypes, "vastu-chakra": vastuChakra, "five-angas": fiveAngas, "rahu-kaal": rahuKaal };

// kind: photo (puja photo, cropped 4:3), screen (phone screenshot), diagram (SVG above)
const P = (src, alt, caption) => ({ kind: "photo", src: `/pujas/img/${src}.jpg`, w: 1000, h: 1000, alt, caption });
const S = (src, w, h, alt, caption) => ({ kind: "screen", src: `/assets/${src}`, w, h, alt, caption });
const D = (name, alt, caption) => ({ kind: "diagram", src: `/assets/services/${name}.svg`, svg: name, alt, caption });

export const FIGURES = {
    "/best-kundli-app": [
        { after: 2, ...D("north-chart", "North Indian Kundli with the twelve houses numbered from the lagna", "When you compare two apps, check the sign in house 1 and the Moon's sign first.") },
    ],
    "/best-kundli-matching-app": [
        { after: 2, ...D("guna-points", "Bar chart of the eight kootas: Varna 1, Vashya 2, Tara 3, Yoni 4, Graha Maitri 5, Gana 6, Bhakoot 7 and Nadi 8", "Each koota's highest score. Losing Nadi costs eight times as much as losing Varna.") },
    ],
    "/best-panchang-app": [
        { after: 2, ...D("rahu-kaal", "Rahu Kaal by weekday shown as one of eight parts of the daytime", "Rahu Kaal is one eighth of the daytime, so its clock time changes with your city's sunrise and sunset.") },
        { after: 4, ...D("five-angas", "The five angas: tithi, vaar, nakshatra, yoga and karana", "The five things every Panchang app should show, each with its end time.") },
    ],
    "/best-astrology-app-india": [
        { after: 4, ...S("app-ai.webp", 490, 1001, "AstroShrine AI Astrologer screen with topics such as career, love and finance", "The AI Astrologer is labelled as AI and kept apart from the human astrologers.") },
        { after: 6, ...S("tour-home.webp", 720, 1481, "AstroShrine app home screen with daily horoscope, free kundli and live astrologers", "The app's home screen: daily horoscope, free Kundli, gemstones and Kundli matching in one place.") },
    ],
    "/online-astrologer-consultation": [
        { after: 0, ...S("tour-astrologers.webp", 720, 1481, "List of astrologers in the AstroShrine app with online status, languages and per-minute rate", "Each astrologer's expertise, languages, status and per-minute rate are shown before you connect.") },
        { after: 1, ...S("app-chat.webp", 478, 996, "A question about an investment period answered in the AstroShrine AI Astrologer chat", "A chat answer that names the dasha it is based on and ends with a reminder that readings are guidance.") },
    ],
    "/free-online-kundli": [
        { after: 2, ...D("north-chart", "North Indian kundli diagram showing the twelve houses and their themes", "In a North Indian chart the houses stay fixed; the signs move with your lagna.") },
        { after: 3, ...S("tour-kundli-chart.webp", 720, 1481, "A janam kundli (D1 rashi chart) in the AstroShrine app with the lagna and planets", "The free kundli in the app: the D1 chart, lagna and nakshatra, with the planets placed.") },
    ],
    "/kundli-analysis": [
        { after: 0, ...D("reading-order", "Diagram of the usual order of a kundli reading from lagna to divisional charts", "From the lagna to the divisional charts: the sequence most chart readings follow.") },
        { after: 1, ...S("app-kundli.webp", 482, 984, "AstroShrine house analysis for the 7th bhav with supporting and challenging factors", "A house-by-house view: the planets in the bhav, and what supports or challenges it.") },
    ],
    "/daily-horoscope-rashifal": [
        { after: 0, kind: "diagram", src: "/assets/zodiac-wheel.png", w: 1040, h: 1190, alt: "The twelve zodiac signs arranged around the Sun", caption: "The twelve signs. In Vedic astrology your rashi is the one the Moon was in at your birth." },
        { after: 2, ...D("moon-houses", "Wheel of the twelve houses counted from your rashi, coloured favourable, mixed or take care", "The Moon's house from your rashi is the main key to a Vedic day reading.") },
    ],
    "/online-palmistry-consultation": [
        { after: 0, ...D("hand-types", "Four hand types: earth, air, water and fire, drawn by palm and finger length", "Palm shape and finger length are the first things a palmist looks at.") },
        { after: 1, ...D("palm", "A palm with the heart, head, life and fate lines and the mounts of Jupiter, Saturn, Sun, Mercury and Venus", "The four main lines and the mounts named after the planets.") },
    ],
    "/online-numerology-consultation": [
        { after: 0, ...D("numerology-calc", "Worked example of Mulank 5 and Bhagyank 7 for the date 14 August 1992", "Mulank uses the day of birth; Bhagyank uses the whole date.") },
        { after: 2, ...D("lo-shu", "Lo Shu grid for 14 August 1992 showing present and missing numbers", "The Lo Shu grid places each digit of the date in a fixed 3 × 3 square.") },
    ],
    "/tarot-reading": [
        { after: 0, ...D("tarot-spread", "Three tarot cards, The Moon, The Star and The Sun, laid out as what was, what is and next step", "Three cards read in order: what was, what is, and the next step.") },
        { after: 2, ...D("tarot-suits", "The four tarot suits with their themes: Cups, Wands, Swords and Pentacles", "Each suit has fourteen cards: ace to ten, and four court cards.") },
    ],
    "/online-vastu-consultant": [
        { after: 0, ...P("griha-pravesh-puja", "A couple entering a new home decorated with marigold garlands", "A new home is when many families first think about Vastu.") },
        { after: 3, ...D("vastu-chakra", "The 16-zone Vastu chakra with the theme of each direction", "The 16 zones around the centre of a plan, each with its traditional theme.") },
    ],
    "/online-puja-booking": [
        { after: 0, ...P("navgrah-havan", "Family seated around a havan kund during a puja", "A havan in progress. Pujas booked online are done with a sankalp in your name and gotra.") },
        { after: 1, ...P("lakshmi-puja", "Maa Lakshmi seated on a lotus with diyas around", "Lakshmi Puja is among the pujas listed by purpose.") },
    ],
    "/rudrabhishek-puja-booking": [
        { after: 0, ...P("parthiv-rudrabhishek", "Water being poured over a Shivling during abhishek, with marigolds and diyas", "Abhishek: a steady stream of water, milk or other dravyas over the Shivling.") },
        { after: 3, ...P("maha-shivratri-puja", "Lord Shiva in meditation", "Mondays, Pradosh, Shravan and Maha Shivratri are traditionally favoured for Rudrabhishek.") },
    ],
    "/panchang-shubh-muhurat": [
        { after: 0, ...D("five-angas", "Diagram of the five angas: tithi, vaar, nakshatra, yoga and karana", "The five limbs that give the panchang its name.") },
        { after: 1, ...D("rahu-kaal", "Rahu Kaal by weekday shown as one of eight daytime parts", "Rahu Kaal is a fixed eighth of the daytime that moves with the weekday.") },
    ],
    "/spiritual-guidance": [
        { after: 0, ...P("shani-tailabhishek", "A home altar with a lit diya, a small murti and puja items", "A small, regular practice at a home altar.") },
        { after: 1, ...S("app-ai.webp", 490, 1001, "AstroShrine AI Astrologer topics screen", "For a quick question at any hour, the AI Astrologer is there, clearly marked as AI.") },
    ],
    "/vedic-healers": [
        { after: 1, ...P("navgrah-shanti-puja", "The nine grahas arranged in a circle around the Sun", "Vedic remedies are chosen for the graha that needs care in your chart.") },
        { after: 2, ...P("navgrah-mantra-jaap", "Rudraksha malas used for mantra jaap", "Japa on a mala: one of the remedies that costs nothing.") },
    ],
};
