// Makes a 1200x630 AstroShrine poster for every blog post that has no picture, and puts it on the post.
//
//   npm run posters                     every post whose card still shows the sun logo in place of a picture
//   npm run posters -- --only <slug>    one post (made again even if it has a poster); several: --only a,b,c
//   npm run posters -- --style comic    the niche style: NASA planet photos and a picture for the topic (tools/poster-comic.mjs)
//   npm run posters -- --dry            list what would be made, change nothing
//
// A post "has no picture" when its card in blog/index.html uses /assets/logo-sun.jpg with the post's title as alt text
// (how new posts without a picture are published). For each one this script:
//   1. draws the poster (navy and gold, the post's title, zodiac wheel, AstroShrine footer) and saves it as
//      blog/images/<slug>.jpg, the size of the other posters (1200x630, also right for link previews);
//   2. points the card at the poster;
//   3. puts the poster at the top of the post (as the other posts with a picture have it) and adds og:image and a
//      large Twitter card, so shared links show the poster.
// It draws with the Chrome or Edge already installed (set CHROME_PATH to pick one) and needs Node 22 or newer.
// Fonts come from Google Fonts, so it needs an internet connection.

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BLOG = join(ROOT, "blog");
const INDEX = join(BLOG, "index.html");
const PLACEHOLDER = "/assets/logo-sun.jpg";
const SITE = "https://www.astroshrine.in";
const W = 1200, H = 630;

const args = process.argv.slice(2);
const DRY = args.includes("--dry");
const ONLY = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",").filter(Boolean) : null;
const STYLE = args.includes("--style") ? args[args.indexOf("--style") + 1] : "classic";
if (!["classic", "comic"].includes(STYLE)) { console.error(`Unknown --style "${STYLE}": use classic or comic`); process.exit(1); }
const { comicPoster } = STYLE === "comic" ? await import("./poster-comic.mjs") : {};

// ---------- reading the blog ----------
const decode = s => s.replace(/<[^>]+>/g, "").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&rarr;/g, "→")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

let index = readFileSync(INDEX, "utf8");
const cards = [...index.matchAll(/<article class="b-card">([\s\S]*?)<\/article>/g)].map(m => {
    const html = m[1];
    const slug = (html.match(/<a href="\/blog\/([^"]+)">/) || [])[1];
    const img = html.match(/<img src="([^"]+)" alt="([^"]*)"/) || [];
    const title = decode((html.match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || "");
    const category = decode((html.match(/<p class="b-cat">([\s\S]*?)<\/p>/) || [])[1] || "");
    return { slug, src: img[1], alt: decode(img[2] || ""), title, category };
}).filter(c => c.slug && existsSync(join(BLOG, `${c.slug}.html`)));

const todo = cards.filter(c => ONLY ? ONLY.includes(c.slug) : c.src === PLACEHOLDER && c.alt === c.title);
const missing = ONLY ? ONLY.filter(s => !todo.some(c => c.slug === s)) : [];
if (missing.length) { console.error(`No card in blog/index.html for: ${missing.join(", ")}`); process.exit(1); }
if (!todo.length) { console.log("Every post already has a picture."); process.exit(0); }
console.log(`${todo.length} poster(s) to make:\n${todo.map(c => `  ${c.slug}`).join("\n")}`);
if (DRY) process.exit(0);

// ---------- the poster ----------
const SIGNS = [["Aries", "मेष", "♈"], ["Taurus", "वृषभ", "♉"], ["Gemini", "मिथुन", "♊"], ["Cancer", "कर्क", "♋"],
    ["Leo", "सिंह", "♌"], ["Virgo", "कन्या", "♍"], ["Libra", "तुला", "♎"], ["Scorpio", "वृश्चिक", "♏"],
    ["Sagittarius", "धनु", "♐"], ["Capricorn", "मकर", "♑"], ["Aquarius", "कुंभ", "♒"], ["Pisces", "मीन", "♓"]];
const PLANETS = [["Sun", "सूर्य", "☉"], ["Moon", "चंद्र", "☽"], ["Mars", "मंगल", "♂", "Mangal"], ["Mercury", "बुध", "☿"],
    ["Jupiter", "गुरु", "♃", "Guru"], ["Venus", "शुक्र", "♀"], ["Saturn", "शनि", "♄", "Shani"], ["Rahu", "राहु", "☊"], ["Ketu", "केतु", "☋"]];
const VS = "\uFE0E"; // text style, not emoji

// signs and planets named in the title, in the order they appear
function symbolsIn(title) {
    const found = [];
    for (const [en, hi, glyph, alias] of [...SIGNS, ...PLANETS]) {
        const words = [en, alias].filter(Boolean).map(w => `\\b${w}\\b`);
        const re = new RegExp(`${words.join("|")}|${hi}`);
        const m = title.match(re);
        if (m) found.push({ at: m.index, name: /[a-z]/i.test(m[0]) ? en : hi, glyph, sign: SIGNS.some(s => s[0] === en) });
    }
    return found.sort((a, b) => a.at - b.at);
}

function wheel(symbols, logo) {
    const R1 = 192, R2 = 232, deg = Math.PI / 180;
    const pt = (r, a) => `${(r * Math.cos((a - 90) * deg)).toFixed(1)} ${(r * Math.sin((a - 90) * deg)).toFixed(1)}`;
    const lit = new Set(symbols.filter(s => s.sign).map(s => s.glyph));
    let out = "";
    SIGNS.forEach(([, , glyph], i) => {
        const a0 = i * 30, a1 = a0 + 30, on = lit.has(glyph);
        if (on) out += `<path d="M${pt(R1, a0)} L${pt(R2, a0)} A${R2} ${R2} 0 0 1 ${pt(R2, a1)} L${pt(R1, a1)} A${R1} ${R1} 0 0 0 ${pt(R1, a0)}Z" fill="#F5C542"/>`;
        out += `<line x1="${pt(R1, a0).split(" ")[0]}" y1="${pt(R1, a0).split(" ")[1]}" x2="${pt(R2, a0).split(" ")[0]}" y2="${pt(R2, a0).split(" ")[1]}"/>`;
        const [x, y] = pt((R1 + R2) / 2, a0 + 15).split(" ");
        out += `<text x="${x}" y="${y}" class="${on ? "on" : ""}">${glyph}${VS}</text>`;
    });
    const main = symbols[0];
    const centre = main
        ? `<text x="0" y="6" class="big">${main.glyph}${VS}</text>`
        : `<image href="${logo}" x="-82" y="-82" width="164" height="164" clip-path="url(#c)"/>`;
    const planets = [20, 95, 160, 235, 300].map((a, i) => `<circle cx="${pt(152, a).split(" ")[0]}" cy="${pt(152, a).split(" ")[1]}" r="${[5, 3.5, 6, 3, 4.5][i]}" class="pl"/>`).join("");
    return `<svg viewBox="-250 -250 500 500" class="wheel">
      <defs><radialGradient id="g"><stop offset="0" stop-color="rgba(245,197,66,.45)"/><stop offset="1" stop-color="rgba(245,197,66,0)"/></radialGradient>
      <clipPath id="c"><circle r="82"/></clipPath></defs>
      <circle r="248" class="faint"/><circle r="${R2}"/><circle r="${R1}"/>${out}
      <circle r="152" class="dash"/>${planets}
      <circle r="118" fill="url(#g)" stroke="none"/><circle r="104" class="inner"/>${centre}</svg>`;
}

function poster(card, logo) {
    const title = card.title;
    const cut = title.indexOf(": ");
    const [t1, t2] = cut > 0 ? [title.slice(0, cut), title.slice(cut + 2)] : [title, ""];
    const symbols = symbolsIn(title);
    const names = [...new Map(symbols.map(s => [s.name, `${s.glyph}${VS} ${s.name}`])).values()].slice(0, 4);
    const label = card.category || "AstroShrine Blog";
    return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Martel:wght@800&family=Mukta:wght@500;600;700;800&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;font-family:Mukta,'Nirmala UI','Segoe UI',sans-serif;color:#fff;
  background:radial-gradient(820px 640px at 80% 42%,#213a7c 0%,#12245a 38%,#0a1640 68%,#070e2a 100%)}
.stars{position:absolute;inset:0;opacity:.75;background-size:290px 210px;background-image:
  radial-gradient(1.6px 1.6px at 30px 40px,rgba(255,255,255,.75) 50%,transparent),radial-gradient(1.2px 1.2px at 150px 120px,rgba(255,255,255,.6) 50%,transparent),
  radial-gradient(1.4px 1.4px at 240px 30px,rgba(255,255,255,.55) 50%,transparent),radial-gradient(1.8px 1.8px at 90px 180px,rgba(245,197,66,.8) 50%,transparent),
  radial-gradient(1px 1px at 200px 170px,rgba(255,255,255,.6) 50%,transparent)}
.halo{position:absolute;left:640px;top:-150px;width:820px;height:820px;border-radius:50%;border:34px solid rgba(255,255,255,.035)}
.wheel{position:absolute;left:715px;top:30px;width:450px;height:450px;overflow:visible}
.wheel circle,.wheel line{fill:none;stroke:rgba(245,197,66,.45);stroke-width:1.2}
.wheel .faint{stroke:rgba(245,197,66,.14)}
.wheel .dash{stroke:rgba(255,255,255,.22);stroke-dasharray:2 7}
.wheel .inner{stroke:rgba(245,197,66,.6);stroke-width:1.5}
.wheel .pl{fill:#F5C542;stroke:none}
.wheel text{font-family:'Segoe UI Symbol','Noto Sans Symbols 2','Noto Sans Symbols',sans-serif;font-size:21px;fill:rgba(245,197,66,.62);text-anchor:middle;dominant-baseline:central}
.wheel text.on{fill:#0C1A45;font-size:24px;font-weight:700}
.wheel text.big{font-size:118px;fill:#F5C542;filter:drop-shadow(0 0 18px rgba(245,197,66,.6))}
.left{position:absolute;left:70px;top:44px;width:640px;height:430px;display:flex;align-items:center}
.in{width:100%}
.label{display:inline-block;background:#E8892B;color:#fff;font-weight:700;font-size:22px;line-height:1;padding:10px 20px 8px;border-radius:999px;margin-bottom:22px}
.t1{font-weight:800;color:#F5C542;font-size:62px;line-height:1.1;letter-spacing:-.01em}
.t1.hi{font-family:Martel,'Nirmala UI',serif;line-height:1.3;letter-spacing:0}
.t2{font-weight:700;color:#fff;font-size:35px;line-height:1.22;margin-top:14px}
.foot{position:absolute;left:70px;right:70px;top:505px;border-top:1px solid rgba(245,197,66,.32);padding-top:22px;display:flex;align-items:center;gap:18px}
.foot img{width:60px;height:60px;border-radius:50%}
.brand b{display:block;font-size:27px;font-weight:800;letter-spacing:.16em;line-height:1.1}
.brand span{display:block;font-size:18px;color:rgba(255,255,255,.75);margin-top:4px}
.names{margin-left:auto;color:#F5C542;font-weight:700;font-size:23px;white-space:nowrap}
</style></head><body>
<div class="stars"></div><div class="halo"></div>
${wheel(symbols, logo)}
<div class="left"><div class="in">
  <span class="label">${esc(label)}</span>
  <div class="t1${/[\u0900-\u097F]/.test(t1) ? " hi" : ""}">${esc(t1)}</div>${t2 ? `<div class="t2">${esc(t2)}</div>` : ""}
</div></div>
<div class="foot"><img src="${logo}" alt=""><div class="brand"><b>ASTROSHRINE</b><span>Divine Guidance • Cosmic Wisdom · astroshrine.in</span></div>
  ${names.length ? `<div class="names">${names.map(n => esc(n)).join(" · ")}</div>` : ""}</div>
<script>
// shrink the title until it fits its box
document.fonts.ready.then(() => {
  const box = document.querySelector(".left"), inner = document.querySelector(".in");
  const t1 = document.querySelector(".t1"), t2 = document.querySelector(".t2");
  let s = 62;
  while (inner.offsetHeight > box.clientHeight && s > 30) { s -= 2; t1.style.fontSize = s + "px"; if (t2) t2.style.fontSize = Math.round(s * .57) + "px"; }
  document.body.dataset.ready = "1";
});
</script></body></html>`;
}

// ---------- drawing with headless Chrome over the DevTools protocol ----------
function findChrome() {
    const list = [process.env.CHROME_PATH,
        "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
    const hit = list.find(p => p && existsSync(p));
    if (!hit) throw new Error("Chrome or Edge not found: set CHROME_PATH to the browser's program file.");
    return hit;
}

async function openBrowser() {
    const profile = mkdtempSync(join(tmpdir(), "as-posters-"));
    const proc = spawn(findChrome(), ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
        "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", `--window-size=${W},${H}`, "about:blank"]);
    const wsUrl = await new Promise((ok, fail) => {
        let buf = "";
        proc.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
        proc.on("exit", c => fail(new Error(`browser exited (${c}): ${buf}`)));
        setTimeout(() => fail(new Error("browser did not start")), 20000);
    });
    const port = new URL(wsUrl).port;
    const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === "page");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
    let id = 0; const waiting = new Map(), listeners = [];
    ws.onmessage = e => {
        const msg = JSON.parse(e.data);
        if (msg.id && waiting.has(msg.id)) { const [ok, fail] = waiting.get(msg.id); waiting.delete(msg.id); msg.error ? fail(new Error(msg.error.message)) : ok(msg.result); }
        else if (msg.method) listeners.forEach(l => l(msg));
    };
    const send = (method, params = {}) => new Promise((ok, fail) => { waiting.set(++id, [ok, fail]); ws.send(JSON.stringify({ id, method, params })); });
    const once = method => new Promise(ok => { const l = m => { if (m.method === method) { listeners.splice(listeners.indexOf(l), 1); ok(m); } }; listeners.push(l); });
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    const close = () => { try { ws.close(); } catch (e) {} proc.kill(); setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch (e) {} }, 500); };
    return { send, once, close };
}

async function draw(b, html, out) {
    const file = join(tmpdir(), `as-poster-${process.pid}.html`);
    writeFileSync(file, html);
    const loaded = b.once("Page.loadEventFired");
    await b.send("Page.navigate", { url: pathToFileURL(file).href });
    await loaded;
    await b.send("Runtime.evaluate", { awaitPromise: true, expression:
        "new Promise(r => { const t = Date.now(); (function w(){ document.body.dataset.ready || Date.now() - t > 15000 ? r() : setTimeout(w, 50); })(); })" });
    const shot = await b.send("Page.captureScreenshot", { format: "jpeg", quality: STYLE === "comic" ? 84 : 90, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
    writeFileSync(out, Buffer.from(shot.data, "base64"));
    rmSync(file, { force: true });
}

// ---------- putting the poster on the post ----------
function wire(card) {
    const img = `/blog/images/${card.slug}.jpg`;
    // the card in blog/index.html
    const from = `<a href="/blog/${card.slug}"><img src="${card.src}"`;
    if (index.includes(from)) index = index.replace(from, `<a href="/blog/${card.slug}"><img src="${img}"`);
    // the post: picture at the top, and the picture for shared links
    const file = join(BLOG, `${card.slug}.html`);
    let post = readFileSync(file, "utf8");
    const eol = post.includes("\r\n") ? "\r\n" : "\n";
    // newer posts leave an empty line after <article> where the picture goes
    if (!post.includes('class="b-hero"'))
        post = post.replace(/(<article(?: class="b-body")?>\r?\n)(?:[ \t]*\r?\n)?/, `$1  <img src="${img}" alt="" class="b-hero" loading="lazy">${eol}`);
    if (!post.includes('property="og:image"'))
        post = post.replace(/(\s*)(<meta property="og:description"[^>]*>)/, `$1$2$1<meta property="og:image" content="${SITE}${img}">` +
            `$1<meta property="og:image:width" content="${W}">$1<meta property="og:image:height" content="${H}">`);
    if (!post.includes('name="twitter:image"'))
        post = post.replace(/(\s*)<meta name="twitter:card" content="summary">/,
            `$1<meta name="twitter:card" content="summary_large_image">$1<meta name="twitter:image" content="${SITE}${img}">`);
    writeFileSync(file, post);
}

const logo = `data:image/jpeg;base64,${readFileSync(join(ROOT, "assets", "logo-sun.jpg")).toString("base64")}`;
const browser = await openBrowser();
try {
    for (const card of todo) {
        await draw(browser, STYLE === "comic" ? comicPoster(card, logo) : poster(card, logo), join(BLOG, "images", `${card.slug}.jpg`));
        wire(card);
        console.log(`  made blog/images/${card.slug}.jpg`);
    }
    writeFileSync(INDEX, index);
} finally {
    browser.close();
}
console.log("Done. Check the posters in blog/images/ and the blog at /blog before publishing.");
