// Refreshes a /<code>/rashifal page in the browser with its day's readings (rashifal.js does this for English and Hindi).
// The page already holds the readings written by tools/daily-rashifal.mjs; those stay if the API cannot be reached.
import { DAY_KEYS, TRANSLATED, fields, firstSentence, istDate, pretty, put, readingOf, translate } from "/rashifal/fields.mjs";

const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? "http://localhost:3011/v1/horoscope/daily" // tools/dev-api-proxy.mjs
    : "https://app-backend-production-a782.up.railway.app/v1/horoscope/daily";
const root = document.querySelector(".rs-reading, .rs-index");
const code = root.dataset.lang, dayKey = root.dataset.day, wanted = istDate(DAY_KEYS.indexOf(dayKey) - 1);
const isSign = root.classList.contains("rs-reading");
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const fill = (field, ...nodes) => root.querySelector(`.rs-fill[data-field="${field}"]`)?.replaceChildren(...nodes);
const json = url => fetch(url).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });

// the Moon's sign from the real sky (Lahiri, as on the Panchang page)
const moonSign = (ymd, hhmm) => {
    const A = window.Astronomy, t = A.MakeTime(new Date(`${ymd}T${hhmm}:00+05:30`));
    const ayan = 23.85306 + 0.0139694 * (t.tt / 365.25);
    return Math.floor((((A.EclipticGeoMoon(t).lon - ayan) % 360) + 360) % 360 / 30);
};
const RATE = [0, 1, 0, 2, 1, 0, 0, 2, 1, 0, 0, 2]; // good, mixed, care: by the Moon's house, as in rashifal.js
function moon(pack) {
    if (!isSign || !window.Astronomy) return;
    const me = Number(root.dataset.index), house = s => ((s - me + 12) % 12) + 1;
    const [am, pm] = [moonSign(wanted, "06:00"), moonSign(wanted, "18:00")];
    const where = s => put(pack.moonIn, { m: pack.signs[s], n: house(s) });
    const box = el("div"), head = el("p", "rs-moon-head"), rate = RATE[house(am) - 1];
    head.append(el("span", `rs-rate rs-rate--${["good", "mid", "low"][rate]}`, pack.rate[rate]), el("b", null, where(am)));
    box.append(head, el("p", null, pack.moon[house(am) - 1]));
    if (pm !== am) box.append(el("p", "rs-small", `${pack.later} ${where(pm)}. ${pack.moon[house(pm) - 1]}`));
    fill("moon", box);
}

function render(pack, data) {
    document.querySelectorAll(".rs-date").forEach(d => (d.textContent = pretty(pack, data.date)));
    if (!isSign) {
        root.querySelectorAll(".rs-card").forEach(c => { const h = readingOf(data, c.dataset.sign); if (h) c.querySelector(".rs-teaser").textContent = firstSentence(h.prediction); });
        return;
    }
    const f = fields(pack, data, Number(root.dataset.index), dayKey);
    if (!f) throw new Error("sign missing");
    const lead = el("p", "rs-lead");
    lead.append(el("b", null, f.lead), f.prediction);
    fill("overview", lead);
    for (const k of ["career", "love", "health"]) fill(k, el("p", null, f[k]));
    for (const k of ["luckyNumber", "luckyColor", "luckyTime", "mood", "remedy", "faqNumber", "faqColor"]) fill(k, f[k]);
}

async function load(pack) {
    document.querySelector(".pc-error")?.remove();
    let message = pack.err;
    try {
        const own = TRANSLATED.includes(code);
        let data = await json(`${API}?lang=${own ? "en" : code}&date=${wanted}`);
        // an older day, or English in place of the asked language, is never shown as the asked one
        if (data.date !== wanted || data.language !== (own ? "en" : code) || !data.horoscopes?.length) { message = pack.wait; throw new Error("not ready"); }
        if (own) data = translate(data, await json(`/rashifal/lang/${code}-readings.json`));
        render(pack, data);
    } catch (e) {
        console.error("[rashifal]", e);
        if (root.dataset.date === wanted) return; // the page was written with this day's readings
        const box = el("div", "pc-error"), retry = el("button", "btn btn-outline btn-sm", pack.retry);
        retry.type = "button";
        retry.addEventListener("click", () => load(pack));
        box.append(el("p", null, message), retry);
        root.prepend(box);
    }
}

const pack = await json(`/rashifal/lang/${code}.json`);
try { moon(pack); } catch (e) { console.error("[rashifal] moon", e); fill("moon", "—"); }
load(pack);
