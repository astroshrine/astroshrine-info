// Fills the Rashifal pages (built by tools/make-rashifal.mjs) with yesterday's, today's or tomorrow's readings (data-day) from the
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

    // yesterday, today or tomorrow, as the page says; the readings change at midnight IST
    const dayKey = (reading || document.querySelector(".rs-index"))?.dataset.day || "today";
    const W = {
        yesterday: { offset: -1, Hing: "Beete kal ka", day: "yesterday", days: "yesterday's", Days: "Yesterday's" },
        today: { offset: 0, Hing: "Aaj ka", day: "today", days: "today's", Days: "Today's" },
        tomorrow: { offset: 1, Hing: "Kal ka", day: "tomorrow", days: "tomorrow's", Days: "Tomorrow's" },
    }[dayKey];
    const istDate = (plusDays) => new Date(Date.now() + 5.5 * 3600e3 + plusDays * 864e5).toISOString().slice(0, 10);
    const wanted = istDate(W.offset);

    // ─── Moon transit (chandra gochar) from the real sky, worked out here with Astronomy Engine ───
    const HOUSE = [
        ["Favourable", "The Moon is in your own sign: feelings are clear and energy is good for personal matters and fresh starts."],
        ["Mixed", "The Moon is in your 2nd house: family, food and money are in focus. Speak gently and spend with care."],
        ["Favourable", "The Moon is in your 3rd house: courage and effort pay off. Good for short trips, writing and calls."],
        ["Take care", "The Moon is in your 4th house: home and mother are in focus and the mind can feel restless. Keep the day simple."],
        ["Mixed", "The Moon is in your 5th house: children, study and romance are in focus. Avoid hasty decisions and risky bets."],
        ["Favourable", "The Moon is in your 6th house: good for clearing work, debts and health routines. Rivals stay quiet."],
        ["Favourable", "The Moon is in your 7th house: partnership and meetings are favoured. Good for time with your spouse or partner."],
        ["Take care", "The Moon is in your 8th house, called Chandrashtama: traditionally a day for patience. Put off big new starts and drive with care."],
        ["Mixed", "The Moon is in your 9th house: faith, elders and long-range plans are in focus. A good day for prayer and learning."],
        ["Favourable", "The Moon is in your 10th house: work and reputation are favoured. Good for getting important things done."],
        ["Favourable", "The Moon is in your 11th house: gains and friends are favoured. One of the best places for the Moon."],
        ["Take care", "The Moon is in your 12th house: expenses and rest are in focus. Good for prayer and sleep, not for big spending."],
    ];
    const SIGNS = ["Mesh", "Vrishabh", "Mithun", "Kark", "Simha", "Kanya", "Tula", "Vrishchik", "Dhanu", "Makar", "Kumbh", "Meen"];
    const moonSign = (ymd, hhmm) => {
        const A = window.Astronomy;
        const t = A.MakeTime(new Date(`${ymd}T${hhmm}:00+05:30`));
        const ayan = 23.85306 + 0.0139694 * (t.tt / 365.25); // Lahiri, as on the Panchang page
        return Math.floor((((A.EclipticGeoMoon(t).lon - ayan) % 360) + 360) % 360 / 30);
    };
    const renderMoon = (ymd) => {
        if (!reading || !window.Astronomy) return;
        const me = Number(reading.dataset.index);
        const house = s => ((s - me + 12) % 12) + 1;
        const [am, pm] = [moonSign(ymd, "06:00"), moonSign(ymd, "18:00")];
        const [rating, text] = HOUSE[house(am) - 1];
        const box = el("div");
        const head = el("p", "rs-moon-head");
        head.append(el("span", `rs-rate rs-rate--${rating === "Favourable" ? "good" : rating === "Mixed" ? "mid" : "low"}`, rating),
            el("b", null, `Moon in ${SIGNS[am]}, your ${ordinal(house(am))} house`));
        box.append(head, el("p", null, text));
        if (pm !== am) box.append(el("p", "rs-small", `The Moon moves into ${SIGNS[pm]}, your ${ordinal(house(pm))} house, later in the day (by 6 PM IST): ${HOUSE[house(pm) - 1][1].replace(/^The Moon is in your \S+ house: /, "").replace(/^The Moon is in your own sign: /, "")}`));
        fill("moon", box);
    };
    const ordinal = n => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");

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
        fill("overview", overview);
        fill("career", el("p", null, h.career || "—"));
        fill("love", el("p", null, h.love || "—"));
        fill("health", el("p", null, h.health || "—"));
        fill("luckyNumber", String(h.luckyNumber ?? "—"));
        const swatch = el("span", "rs-swatch");
        if (h.luckyColor && CSS.supports("color", h.luckyColor.toLowerCase().replace(/\s+/g, ""))) swatch.style.background = h.luckyColor.toLowerCase().replace(/\s+/g, "");
        else swatch.hidden = true;
        fill("luckyColor", swatch, h.luckyColor || "—");
        fill("mood", h.mood || "—");
        fill("luckyTime", h.luckyTime || "—");
        fill("remedy", REMEDY[weekday]);
        try { renderMoon(data.date); } catch (e) { console.error("[rashifal] moon", e); fill("moon", "—"); }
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
            ["career", "love", "health", "luckyNumber", "luckyColor", "luckyTime", "mood", "remedy", "faqColor", "faqCareer"].forEach(f => fill(f, "—"));
            try { renderMoon(wanted); } catch (e) { fill("moon", "—"); }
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
        fetch(`${API}?lang=${encodeURIComponent(lang)}${W.offset ? `&date=${wanted}` : ""}`)
            .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then(d => {
                if (!d || !Array.isArray(d.horoscopes)) throw new Error("No horoscope in the answer");
                if (lang !== loadedLang) return;
                // the backend serves an older day when the asked one is not made yet: never show that as the asked day's
                if (W.offset && d.date !== wanted) { loadedLang = null; showError(`${W.Days} Rashifal is not ready yet. Please check back in a little while.`, true); return; }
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
