// Fills the Rashifal pages (built by tools/make-rashifal.mjs) with today's or tomorrow's readings (data-day) from the
// backend's public /v1/horoscope/daily: the same readings the app shows, one set per language per IST day. Text from the API is always
// set as text, never as HTML.
(() => {
    // on localhost the backend's CORS refuses the page, so local dev goes through tools/dev-api-proxy.mjs
    const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
        ? "http://localhost:3011/v1/horoscope/daily"
        : "https://app-backend-production-a782.up.railway.app/v1/horoscope/daily";

    // a simple remedy for the day, by the weekday's planet (Sunday = Surya ... Saturday = Shani)
    const REMEDY = [
        "Offer water (arghya) to the rising Sun and chant “Om Suryaya Namah” 11 times.",
        "Offer water or raw milk on a Shivling and chant “Om Namah Shivaya” 11 times.",
        "Recite the Hanuman Chalisa once and offer a little jaggery (gud) to Hanuman ji.",
        "Offer durva grass to Ganesh ji, or feed green moong or greens to a cow.",
        "Apply a small turmeric (haldi) tilak and chant “Om Brihaspataye Namah” 11 times.",
        "Offer white sweets or kheer to Maa Lakshmi and share them with your family.",
        "In the evening, light a sesame (til) oil diya under a Peepal tree, or donate black til.",
    ];

    const reading = document.querySelector(".rs-reading");
    const cards = [...document.querySelectorAll(".rs-card")];
    if (!reading && !cards.length) return;

    // today or tomorrow, as the page says; the readings change at midnight IST
    const tomorrow = (reading || document.querySelector(".rs-index"))?.dataset.day === "tomorrow";
    const W = tomorrow
        ? { Hing: "Kal ka", Mood: "Tomorrow's mood", day: "tomorrow", days: "tomorrow's", Days: "Tomorrow's" }
        : { Hing: "Aaj ka", Mood: "Today's mood", day: "today", days: "today's", Days: "Today's" };
    const istDate = (plusDays) => new Date(Date.now() + 5.5 * 3600e3 + plusDays * 864e5).toISOString().slice(0, 10);

    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    // the first match gets the nodes themselves (keeping their listeners), any other match a copy
    const fill = (field, ...nodes) => document.querySelectorAll(`.rs-fill[data-field="${field}"]`).forEach((f, i) =>
        f.replaceChildren(...nodes.map(n => typeof n === "string" ? n : i ? n.cloneNode(true) : n)));
    const prettyDate = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const firstSentence = s => (String(s).match(/^.*?[.!?।](\s|$)/) || [s])[0].trim();

    const render = (data) => {
        const date = prettyDate(data.date);
        document.querySelectorAll(".rs-date").forEach(d => (d.textContent = date));
        const find = name => data.horoscopes.find(h => String(h.englishName).trim().toLowerCase() === name.toLowerCase());

        cards.forEach(c => {
            const h = find(c.dataset.sign);
            c.querySelector(".rs-teaser").textContent = h ? firstSentence(h.prediction) : "";
        });
        if (!reading) return;

        const { sign, hinglish } = reading.dataset;
        const h = find(sign);
        if (!h) { showError(`${W.Days} reading for this sign is not available yet. Please check back soon.`, false); return; }
        const weekday = new Date(data.date + "T12:00:00Z").getUTCDay();

        const overview = el("div");
        const lead = el("p", "rs-lead");
        lead.append(el("b", null, `${W.Hing} ${hinglish} rashifal, ${date}: `), h.prediction || "");
        overview.append(lead);
        if (h.mood) overview.append(el("span", "rf-mood", `${W.Mood}: ${h.mood}`));
        fill("overview", overview);
        fill("career", el("p", null, h.career || "—"));
        fill("love", el("p", null, h.love || "—"));
        fill("health", el("p", null, h.health || "—"));
        fill("luckyNumber", String(h.luckyNumber ?? "—"));
        fill("luckyColor", h.luckyColor || "—");
        fill("luckyTime", h.luckyTime || "—");
        fill("remedy", REMEDY[weekday]);
        fill("faqColor", h.luckyColor ? `The lucky color for ${sign} ${W.day}, ${date}, is ${h.luckyColor}.` : `${W.Days} lucky color is not available yet.`);
        fill("faqCareer", h.career ? `For ${hinglish} Rashi ${W.day}: ${h.career}` : `${W.Days} career reading is not available yet.`);
    };

    const showError = (message, canRetry) => {
        const box = el("div", "pc-error");
        box.append(el("p", null, message));
        if (canRetry) {
            const retry = el("button", "btn btn-outline btn-sm", "Try again");
            retry.type = "button";
            retry.addEventListener("click", load);
            box.append(retry);
        }
        if (reading) {
            fill("overview", box);
            ["career", "love", "health", "luckyNumber", "luckyColor", "luckyTime", "remedy", "faqColor", "faqCareer"].forEach(f => fill(f, "—"));
        } else {
            const host = document.querySelector(".rs-index");
            host.querySelector(".pc-error")?.remove();
            host.prepend(box);
        }
    };

    let loadedLang = null;
    function load() {
        const lang = document.documentElement.lang || "en";
        if (lang === loadedLang) return;
        loadedLang = lang;
        fetch(`${API}?lang=${encodeURIComponent(lang)}${tomorrow ? `&date=${istDate(1)}` : ""}`)
            .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then(d => {
                if (!d || !Array.isArray(d.horoscopes)) throw new Error("No horoscope in the answer");
                if (lang !== loadedLang) return;
                // the backend serves an older day when the asked one is not made yet: never show that as tomorrow's
                if (tomorrow && d.date !== istDate(1)) { loadedLang = null; showError("Tomorrow's Rashifal is not ready yet. Please check back in a little while.", true); return; }
                document.querySelector(".rs-index .pc-error")?.remove();
                render(d);
            })
            .catch(e => {
                console.error("[rashifal]", e);
                if (lang !== loadedLang) return;
                loadedLang = null;
                showError(navigator.onLine === false ? `You seem to be offline. Connect to the internet to see ${W.days} Rashifal.` : `Could not load ${W.days} Rashifal. Please try again.`, true);
            });
    }
    load();
    // the language menu (i18n.js) sets <html lang>; readings follow it
    new MutationObserver(load).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
