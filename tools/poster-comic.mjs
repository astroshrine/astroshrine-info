// The comic-style blog poster (1200x630): cartoon planet characters with faces, a comic sunburst and halftone
// background, a bold outlined title panel and the AstroShrine footer, in the brand's navy, gold and saffron.
// Used by make-posters.mjs with --style comic. Which picture a post gets comes from its title:
//   नक्षत्र → the Moon with a constellation · लग्न → the sign's badge with a rising Sun
//   planets named (सूर्य, चंद्र, मंगल, बुध, गुरु, शुक्र, शनि, राहु, केतु) → those planets, up to two
//   a sign named → its badge · anything else → the Sun in front of a Kundli chart

const W = 1200, H = 630;
const INK = "#0b1030";
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const VS = "\uFE0E";

const PLANETS = {
    sun:     { hi: ["सूर्य", "रवि"], en: ["Sun", "Surya"], body: "#FFC83D", shade: "#F29A0B" },
    moon:    { hi: ["चंद्र", "चन्द्र"], en: ["Moon", "Chandra"], body: "#FFF4C9", shade: "#E3CD7C" },
    mars:    { hi: ["मंगल"], en: ["Mars", "Mangal"], body: "#EF5B35", shade: "#B9381A" },
    mercury: { hi: ["बुध"], en: ["Mercury", "Budh"], body: "#3CCBA6", shade: "#1D9A7B" },
    jupiter: { hi: ["गुरु", "बृहस्पति"], en: ["Jupiter", "Guru"], body: "#F6BE72", shade: "#D98B3A" },
    venus:   { hi: ["शुक्र"], en: ["Venus", "Shukra"], body: "#FFD3E4", shade: "#EE98BC" },
    saturn:  { hi: ["शनि"], en: ["Saturn", "Shani"], body: "#6F7FE6", shade: "#4553B8" },
    rahu:    { hi: ["राहु"], en: ["Rahu"], body: "#8A5CC8", shade: "#5C3793" },
    ketu:    { hi: ["केतु"], en: ["Ketu"], body: "#9AA3B8", shade: "#687189" },
};
const SIGNS = [["मेष", "Aries", "♈"], ["वृषभ", "Taurus", "♉"], ["मिथुन", "Gemini", "♊"], ["कर्क", "Cancer", "♋"],
    ["सिंह", "Leo", "♌"], ["कन्या", "Virgo", "♍"], ["तुला", "Libra", "♎"], ["वृश्चिक", "Scorpio", "♏"],
    ["धनु", "Sagittarius", "♐"], ["मकर", "Capricorn", "♑"], ["कुंभ", "Aquarius", "♒"], ["मीन", "Pisces", "♓"]];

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
        const i = Math.max(title.indexOf(hi), (title.match(new RegExp(`\\b${en}\\b`)) || { index: -1 }).index);
        if (i >= 0 && (!sign || i < sign.at)) sign = { glyph, at: i };
    }
    return { planets: planets.map(p => p.key), sign };
}

// a small number from a string, so the same post always gets the same constellation
const seed = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = n => () => ((n = Math.imul(n ^ (n >>> 15), 2246822507) ^ Math.imul(n ^ (n >>> 13), 3266489909)) >>> 0) / 4294967296;

let uid = 0;
function face(r, mood) {
    const ex = 0.31 * r, ey = -0.08 * r, erx = 0.12 * r, ery = 0.155 * r, sw = Math.max(3, r * 0.045);
    const eye = x => `<ellipse cx="${x}" cy="${ey}" rx="${erx}" ry="${ery}" fill="#fff" stroke="${INK}" stroke-width="${sw}"/>
      <circle cx="${x + 0.025 * r}" cy="${ey + 0.03 * r}" r="${0.07 * r}" fill="${INK}"/>
      <circle cx="${x + 0.05 * r}" cy="${ey - 0.005 * r}" r="${0.026 * r}" fill="#fff"/>`;
    const brows = mood === "sly"
        ? `<path d="M${-ex - erx} ${ey - ery - 0.1 * r} L${-ex + erx} ${ey - ery - 0.02 * r} M${ex + erx} ${ey - ery - 0.1 * r} L${ex - erx} ${ey - ery - 0.02 * r}" stroke="${INK}" stroke-width="${sw * 1.1}" stroke-linecap="round"/>`
        : `<path d="M${-ex - erx * 0.8} ${ey - ery - 0.07 * r} Q${-ex} ${ey - ery - 0.16 * r} ${-ex + erx * 0.8} ${ey - ery - 0.07 * r} M${ex - erx * 0.8} ${ey - ery - 0.07 * r} Q${ex} ${ey - ery - 0.16 * r} ${ex + erx * 0.8} ${ey - ery - 0.07 * r}" fill="none" stroke="${INK}" stroke-width="${sw * 0.9}" stroke-linecap="round"/>`;
    const mouth = mood === "sly"
        ? `<path d="M${-0.2 * r} ${0.24 * r} Q${0.02 * r} ${0.36 * r} ${0.24 * r} ${0.17 * r}" fill="none" stroke="${INK}" stroke-width="${sw * 1.1}" stroke-linecap="round"/>`
        : `<path d="M${-0.21 * r} ${0.19 * r} Q0 ${0.44 * r} ${0.21 * r} ${0.19 * r} Z" fill="#7a1f2b" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
           <path d="M${-0.1 * r} ${0.31 * r} Q0 ${0.27 * r} ${0.1 * r} ${0.31 * r} Q0 ${0.37 * r} ${-0.1 * r} ${0.31 * r}Z" fill="#ff7b8a"/>`;
    return `${eye(-ex)}${eye(ex)}${brows}
      <ellipse cx="${-0.52 * r}" cy="${0.17 * r}" rx="${0.13 * r}" ry="${0.08 * r}" fill="#ff6f91" opacity=".55"/>
      <ellipse cx="${0.52 * r}" cy="${0.17 * r}" rx="${0.13 * r}" ry="${0.08 * r}" fill="#ff6f91" opacity=".55"/>${mouth}`;
}

function planet(key, x, y, r) {
    const p = PLANETS[key], id = `b${++uid}`, sw = Math.max(5, r * 0.06);
    let back = "", inside = "", front = "";
    if (key === "sun") {
        const n = 14;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2, a1 = a - Math.PI / n * 0.55, a2 = a + Math.PI / n * 0.55, L = i % 2 ? 1.42 : 1.62;
            back += `<path d="M${Math.cos(a1) * r * 1.02} ${Math.sin(a1) * r * 1.02} L${Math.cos(a) * r * L} ${Math.sin(a) * r * L} L${Math.cos(a2) * r * 1.02} ${Math.sin(a2) * r * 1.02}Z" fill="${i % 2 ? "#FFB020" : "#FF8A00"}" stroke="${INK}" stroke-width="${sw * 0.8}" stroke-linejoin="round"/>`;
        }
    }
    if (key === "saturn") {
        back += `<g transform="rotate(-16)"><ellipse rx="${r * 1.72}" ry="${r * 0.46}" fill="none" stroke="${INK}" stroke-width="${r * 0.2}"/>
          <ellipse rx="${r * 1.72}" ry="${r * 0.46}" fill="none" stroke="#F5C542" stroke-width="${r * 0.12}"/></g>`;
        front += `<g transform="rotate(-16)"><path d="M${-r * 1.72} 0 A${r * 1.72} ${r * 0.46} 0 0 0 ${r * 1.72} 0" fill="none" stroke="${INK}" stroke-width="${r * 0.2}"/>
          <path d="M${-r * 1.72} 0 A${r * 1.72} ${r * 0.46} 0 0 0 ${r * 1.72} 0" fill="none" stroke="#F5C542" stroke-width="${r * 0.12}"/></g>`;
    }
    if (key === "ketu") back += `<path d="M${r * 0.55} ${-r * 0.75} Q${r * 1.9} ${-r * 1.7} ${r * 2.3} ${-r * 1.15} Q${r * 1.6} ${-r * 0.9} ${r * 1.95} ${-r * 0.35} Q${r * 1.3} ${-r * 0.2} ${r * 0.95} ${r * 0.1}Z" fill="#c9d1ff" stroke="${INK}" stroke-width="${sw * 0.8}" stroke-linejoin="round"/>`;
    if (key === "rahu") for (const [dx, dy, rr] of [[-0.95, 0.75, 0.32], [-0.55, 1.0, 0.3], [0.0, 1.08, 0.3], [0.55, 1.0, 0.3], [0.95, 0.72, 0.3]])
        back += `<circle cx="${dx * r}" cy="${dy * r}" r="${rr * r}" fill="#b39ddb" stroke="${INK}" stroke-width="${sw * 0.8}"/>`;
    if (key === "moon") for (const [dx, dy, rr] of [[0.42, -0.5, 0.13], [0.6, 0.35, 0.1], [-0.55, -0.45, 0.08], [0.15, 0.62, 0.07]])
        inside += `<circle cx="${dx * r}" cy="${dy * r}" r="${rr * r}" fill="${p.shade}" opacity=".75"/>`;
    if (key === "mars") for (const [dx, dy, rr] of [[0.5, -0.45, 0.1], [-0.6, 0.45, 0.09], [0.62, 0.4, 0.07]])
        inside += `<circle cx="${dx * r}" cy="${dy * r}" r="${rr * r}" fill="${p.shade}" opacity=".7"/>`;
    if (key === "jupiter") for (const [dy, h] of [[-0.62, 0.12], [0.5, 0.14], [0.78, 0.1]])
        inside += `<rect x="${-r}" y="${dy * r}" width="${2 * r}" height="${h * r}" fill="${p.shade}" opacity=".75"/>`;
    return `<g transform="translate(${x} ${y})">${back}
      <defs><clipPath id="${id}"><circle r="${r}"/></clipPath></defs>
      <g clip-path="url(#${id})"><circle r="${r}" fill="${p.shade}"/><circle cx="${-0.1 * r}" cy="${-0.12 * r}" r="${0.97 * r}" fill="${p.body}"/>${inside}</g>
      <circle r="${r}" fill="none" stroke="${INK}" stroke-width="${sw}"/>
      <ellipse cx="${-0.38 * r}" cy="${-0.5 * r}" rx="${0.24 * r}" ry="${0.12 * r}" transform="rotate(-32 ${-0.38 * r} ${-0.5 * r})" fill="#fff" opacity=".6"/>
      ${face(r, key === "rahu" || key === "ketu" ? "sly" : "happy")}${front}</g>`;
}

const sparkle = (x, y, s, fill = "#FFE27A") => `<path transform="translate(${x} ${y})" d="M0 ${-s} Q${0.16 * s} ${-0.16 * s} ${s} 0 Q${0.16 * s} ${0.16 * s} 0 ${s} Q${-0.16 * s} ${0.16 * s} ${-s} 0 Q${-0.16 * s} ${-0.16 * s} 0 ${-s}Z" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

function constellation(slug) {
    const r = rng(seed(slug)), pts = [];
    for (let i = 0; i < 5; i++) pts.push([60 + r() * 150, -205 + r() * 120]);
    pts.sort((a, b) => a[0] - b[0]);
    return `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="#F5C542" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>` +
        pts.map(([x, y], i) => sparkle(x, y, i % 2 ? 9 : 13, "#fff")).join("");
}

function badge(glyph) {
    return `<circle r="150" fill="#F5C542" stroke="${INK}" stroke-width="9"/>
      <circle r="124" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="3 9"/>
      <text y="8" font-size="170" fill="${INK}" text-anchor="middle" dominant-baseline="central" font-family="'Segoe UI Symbol','Noto Sans Symbols 2',sans-serif">${glyph}${VS}</text>`;
}

function kundli() {
    const s = 165;
    return `<g transform="translate(-40 -30) rotate(-6)"><rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}" rx="14" fill="#16285f" stroke="${INK}" stroke-width="9"/>
      <g stroke="#F5C542" stroke-width="4" fill="none"><path d="M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}"/><path d="M0 ${-s} L${s} 0 L0 ${s} L${-s} 0Z"/></g></g>`;
}

function art(card) {
    uid = 0;
    const { planets, sign } = find(card.title);
    if (/नक्षत्र|nakshatra/i.test(card.title))
        return `${constellation(card.slug)}${planet("moon", -20, 40, 150)}${sparkle(-185, -150, 22)}${sparkle(175, 170, 16)}`;
    if (/लग्न|lagna|ascendant/i.test(card.title) && sign)
        return `<g transform="translate(55 -60)">${badge(sign.glyph)}</g>
          <g transform="translate(-135 128)">${planet("sun", 0, 0, 74)}</g>
          <path d="M-235 196 Q-150 168 -60 190 Q40 214 140 186 Q190 174 230 182 L230 240 L-235 240Z" fill="#1d3a8a"/>
          <path d="M-235 196 Q-150 168 -60 190 Q40 214 140 186 Q190 174 230 182" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${sparkle(-180, -160, 20)}${sparkle(205, 150, 15)}`;
    if (planets.length >= 2)
        return `${planet(planets[0], -60, -60, 112)}${planet(planets[1], 105, 92, 80)}${sparkle(170, -165, 20)}${sparkle(-190, 150, 16)}`;
    if (planets.length === 1)
        return `${planet(planets[0], 0, 10, 150)}${sparkle(-190, -165, 20)}${sparkle(185, 175, 16)}${sparkle(195, -120, 11, "#fff")}`;
    if (sign) return `${badge(sign.glyph)}${sparkle(-185, -160, 20)}${sparkle(180, 170, 16)}`;
    return `${kundli()}${planet("sun", 105, 85, 88)}${sparkle(-185, 170, 18)}${sparkle(185, -175, 16)}`;
}

export function comicPoster(card, logo) {
    // the question or name goes on top, the rest under it: split at ": ", else after "? "
    const title = card.title, colon = title.indexOf(": "), ask = title.indexOf("? ");
    const [t1, t2] = colon > 0 ? [title.slice(0, colon), title.slice(colon + 2)]
        : ask > 0 ? [title.slice(0, ask + 1), title.slice(ask + 2)] : [title, ""];
    const label = card.category || "AstroShrine Blog";
    return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Mukta:wght@600;700;800&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;font-family:Mukta,'Nirmala UI',sans-serif;color:#fff;background:#0f1f52}
.rays{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 930px 285px,rgba(255,255,255,.075) 0deg 7.5deg,rgba(255,255,255,0) 7.5deg 15deg)}
.glow{position:absolute;inset:0;background:radial-gradient(420px 380px at 930px 285px,rgba(245,197,66,.42),rgba(245,197,66,0) 70%),radial-gradient(900px 700px at 20% 110%,rgba(232,137,43,.28),rgba(232,137,43,0) 60%)}
.dots{position:absolute;inset:0;background-image:radial-gradient(circle,rgba(245,197,66,.28) 2.2px,transparent 2.7px);background-size:18px 18px;
  -webkit-mask-image:radial-gradient(560px 420px at 100% 100%,#000,transparent 75%)}
.dots2{position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.12) 1.6px,transparent 2px);background-size:14px 14px;
  -webkit-mask-image:radial-gradient(520px 360px at 0% 0%,#000,transparent 75%)}
.art{position:absolute;left:690px;top:45px;width:480px;height:480px;overflow:visible}
.panel{position:absolute;left:52px;top:78px;width:640px;height:392px;background:#FFF7DE;border:6px solid ${INK};border-radius:22px;
  box-shadow:12px 12px 0 ${INK};display:flex;align-items:center;padding:30px 36px 26px}
.in{width:100%}
.label{position:absolute;left:34px;top:-30px;transform:rotate(-3deg);background:#E8892B;color:#fff;font-weight:800;font-size:23px;line-height:1;
  padding:11px 22px 9px;border:4px solid ${INK};border-radius:999px;box-shadow:5px 5px 0 ${INK};white-space:nowrap}
.t1{font-family:'Baloo 2','Nirmala UI',sans-serif;font-weight:800;color:#0C1A45;font-size:66px;line-height:1.12}
.t2{display:inline;font-weight:700;color:#7a3300;font-size:34px;line-height:1.5;margin-top:12px;
  background:linear-gradient(transparent 58%,rgba(245,197,66,.75) 58%);box-decoration-break:clone;-webkit-box-decoration-break:clone}
.t2w{margin-top:12px}
.foot{position:absolute;left:52px;right:48px;top:522px;height:76px;display:flex;align-items:center;gap:16px}
.foot img{width:62px;height:62px;border-radius:50%;border:4px solid ${INK};box-shadow:4px 4px 0 ${INK}}
.brand b{display:block;font-size:28px;font-weight:800;letter-spacing:.16em;line-height:1.05;text-shadow:3px 3px 0 ${INK}}
.brand span{display:block;font-size:18px;color:#F5C542;margin-top:4px;font-weight:700}
.url{margin-left:auto;background:#F5C542;color:${INK};font-weight:800;font-size:22px;padding:9px 20px 7px;border:4px solid ${INK};border-radius:14px;box-shadow:5px 5px 0 ${INK}}
</style></head><body>
<div class="rays"></div><div class="glow"></div><div class="dots"></div><div class="dots2"></div>
<svg class="art" viewBox="-240 -240 480 480">${art(card)}</svg>
<div class="panel"><span class="label">${esc(label)}</span><div class="in">
  <div class="t1">${esc(t1)}</div>${t2 ? `<div class="t2w"><span class="t2">${esc(t2)}</span></div>` : ""}
</div></div>
<div class="foot"><img src="${logo}" alt=""><div class="brand"><b>ASTROSHRINE</b><span>Divine Guidance • Cosmic Wisdom</span></div>
  <div class="url">astroshrine.in</div></div>
<script>
document.fonts.ready.then(() => {
  const box = document.querySelector(".panel"), inner = document.querySelector(".in");
  const t1 = document.querySelector(".t1"), t2 = document.querySelector(".t2");
  const room = () => box.clientHeight - 56;
  let s = 66;
  while (inner.offsetHeight > room() && s > 30) { s -= 2; t1.style.fontSize = s + "px"; if (t2) t2.style.fontSize = Math.max(22, Math.round(s * .52)) + "px"; }
  document.body.dataset.ready = "1";
});
</script></body></html>`;
}
