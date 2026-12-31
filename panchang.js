// Panchang + daily Rashifal page.
// Panchang is calculated in the browser with the free, open-source Astronomy Engine (assets/astronomy.min.js, MIT):
// sidereal (Lahiri) Sun and Moon give tithi, nakshatra, yoga and karana; sunrise/sunset give the day's kaal timings.
// Rashifal comes from our own public endpoint (the readings the app shows, one set per language per IST day).
(() => {
    const A = Astronomy;

    // ─── Names ("English|हिन्दी") ───────────────────────────────────────────────────────
    const TITHI = ["Pratipada|प्रतिपदा", "Dwitiya|द्वितीया", "Tritiya|तृतीया", "Chaturthi|चतुर्थी", "Panchami|पंचमी", "Shashthi|षष्ठी", "Saptami|सप्तमी", "Ashtami|अष्टमी", "Navami|नवमी", "Dashami|दशमी", "Ekadashi|एकादशी", "Dwadashi|द्वादशी", "Trayodashi|त्रयोदशी", "Chaturdashi|चतुर्दशी"];
    const NAK = ["Ashwini|अश्विनी", "Bharani|भरणी", "Krittika|कृत्तिका", "Rohini|रोहिणी", "Mrigashira|मृगशिरा", "Ardra|आर्द्रा", "Punarvasu|पुनर्वसु", "Pushya|पुष्य", "Ashlesha|आश्लेषा", "Magha|मघा", "Purva Phalguni|पूर्वा फाल्गुनी", "Uttara Phalguni|उत्तरा फाल्गुनी", "Hasta|हस्त", "Chitra|चित्रा", "Swati|स्वाती", "Vishakha|विशाखा", "Anuradha|अनुराधा", "Jyeshtha|ज्येष्ठा", "Mula|मूल", "Purva Ashadha|पूर्वाषाढ़ा", "Uttara Ashadha|उत्तराषाढ़ा", "Shravana|श्रवण", "Dhanishta|धनिष्ठा", "Shatabhisha|शतभिषा", "Purva Bhadrapada|पूर्वा भाद्रपद", "Uttara Bhadrapada|उत्तरा भाद्रपद", "Revati|रेवती"];
    const YOGA = ["Vishkambha|विष्कुम्भ", "Priti|प्रीति", "Ayushman|आयुष्मान", "Saubhagya|सौभाग्य", "Shobhana|शोभन", "Atiganda|अतिगण्ड", "Sukarma|सुकर्मा", "Dhriti|धृति", "Shula|शूल", "Ganda|गण्ड", "Vriddhi|वृद्धि", "Dhruva|ध्रुव", "Vyaghata|व्याघात", "Harshana|हर्षण", "Vajra|वज्र", "Siddhi|सिद्धि", "Vyatipata|व्यतीपात", "Variyana|वरीयान", "Parigha|परिघ", "Shiva|शिव", "Siddha|सिद्ध", "Sadhya|साध्य", "Shubha|शुभ", "Shukla|शुक्ल", "Brahma|ब्रह्म", "Indra|इन्द्र", "Vaidhriti|वैधृति"];
    const KARANA_MOVING = ["Bava|बव", "Balava|बालव", "Kaulava|कौलव", "Taitila|तैतिल", "Garaja|गर", "Vanija|वणिज", "Vishti (Bhadra)|विष्टि (भद्रा)"];
    const VAAR = ["Ravivar|रविवार", "Somvar|सोमवार", "Mangalvar|मंगलवार", "Budhvar|बुधवार", "Guruvar|गुरुवार", "Shukravar|शुक्रवार", "Shanivar|शनिवार"];
    const RASHI = ["Mesha|मेष", "Vrishabha|वृषभ", "Mithuna|मिथुन", "Karka|कर्क", "Simha|सिंह", "Kanya|कन्या", "Tula|तुला", "Vrishchika|वृश्चिक", "Dhanu|धनु", "Makara|मकर", "Kumbha|कुम्भ", "Meena|मीन"];

    const tithiName = i => {
        const paksha = i < 15 ? "Shukla|शुक्ल" : "Krishna|कृष्ण";
        const n = i % 15 === 14 ? (i < 15 ? "Purnima|पूर्णिमा" : "Amavasya|अमावस्या") : TITHI[i % 15];
        const [pe, ph] = paksha.split("|"), [ne, nh] = n.split("|");
        return `${pe} ${ne}|${ph} ${nh}`;
    };
    const karanaName = k => k === 0 ? "Kimstughna|किंस्तुघ्न" : k === 57 ? "Shakuni|शकुनि" : k === 58 ? "Chatushpada|चतुष्पद" : k === 59 ? "Naga|नाग" : KARANA_MOVING[(k - 1) % 7];

    // ─── Astronomy ──────────────────────────────────────────────────────────────────────
    const norm = x => ((x % 360) + 360) % 360;
    // Lahiri ayanamsa: 23°51'11" at J2000, precessing 50.29"/year. Accurate to well under a minute of arc for this century.
    const ayan = t => 23.85306 + 0.0139694 * (t.tt / 365.25);
    const moon = t => A.EclipticGeoMoon(t).lon;
    const sun = t => A.SunPosition(t).elon;
    // each anga as a running number: its floor is the anga's index
    const ANGA = {
        tithi: t => norm(moon(t) - sun(t)) / 12,
        nakshatra: t => norm(moon(t) - ayan(t)) / (360 / 27),
        yoga: t => norm(moon(t) + sun(t) - 2 * ayan(t)) / (360 / 27),
        karana: t => norm(moon(t) - sun(t)) / 6,
    };

    // When does the anga in force at `date` end? Steps 2 h (every anga lasts longer), then halves the gap to ~1 s.
    const endOf = (fn, date) => {
        const idx = Math.floor(fn(A.MakeTime(date)));
        let lo = date.getTime(), hi = lo;
        do { lo = hi; hi += 2 * 3600e3; } while (Math.floor(fn(A.MakeTime(new Date(hi)))) === idx);
        while (hi - lo > 1000) {
            const mid = (lo + hi) / 2;
            if (Math.floor(fn(A.MakeTime(new Date(mid)))) === idx) lo = mid; else hi = mid;
        }
        return { idx, end: new Date(hi) };
    };

    const IST = 5.5 * 3600e3;
    // shortcut: Indian cities only, so every time is IST; add a tz per city before adding cities abroad.
    const panchangFor = (ymd, lat, lon) => {
        const [y, m, d] = ymd.split("-").map(Number);
        const midnight = new Date(Date.UTC(y, m - 1, d) - IST);
        const obs = new A.Observer(lat, lon, 0);
        const rise = (body, dir, from) => { const r = A.SearchRiseSet(body, obs, dir, A.MakeTime(from), 1.2); return r ? r.date : null; };
        const sunrise = rise(A.Body.Sun, +1, midnight);
        const sunset = rise(A.Body.Sun, -1, sunrise);
        const nextSunrise = rise(A.Body.Sun, +1, sunset);
        const moonrise = rise(A.Body.Moon, +1, midnight);
        const moonset = rise(A.Body.Moon, -1, midnight);
        const inDay = t => t && t - midnight < 86400e3 ? t : null;

        // the angas in force at sunrise, and each one that follows before the next sunrise
        const chain = (fn, name) => {
            const out = [];
            let at = sunrise;
            while (at < nextSunrise && out.length < 4) {
                const { idx, end } = endOf(fn, at);
                out.push({ name: name(idx), end });
                at = end;
            }
            return out;
        };

        // day split in 8 parts; which part is Rahu / Yamaganda / Gulika depends on the weekday (Sun..Sat)
        const day = (sunset - sunrise) / 8;
        const part = n => [new Date(+sunrise + (n - 1) * day), new Date(+sunrise + n * day)];
        const wd = new Date(+sunrise + IST).getUTCDay();
        const noon = (+sunrise + +sunset) / 2, muhurta = (sunset - sunrise) / 15;
        const t = A.MakeTime(sunrise);
        const sid = x => Math.floor(norm(x - ayan(t)) / 30);

        return {
            sunrise, sunset, moonrise: inDay(moonrise), moonset: inDay(moonset),
            vaar: VAAR[wd],
            paksha: ANGA.tithi(t) < 15 ? "Shukla Paksha|शुक्ल पक्ष" : "Krishna Paksha|कृष्ण पक्ष",
            tithi: chain(ANGA.tithi, i => tithiName(i)),
            nakshatra: chain(ANGA.nakshatra, i => NAK[i]),
            yoga: chain(ANGA.yoga, i => YOGA[i]),
            karana: chain(ANGA.karana, k => karanaName(k)),
            sunSign: RASHI[sid(sun(t))], moonSign: RASHI[sid(moon(t))],
            rahu: part([8, 2, 7, 5, 6, 4, 3][wd]),
            yamaganda: part([5, 4, 3, 2, 1, 7, 6][wd]),
            gulika: part([7, 6, 5, 4, 3, 2, 1][wd]),
            abhijit: [new Date(noon - muhurta / 2), new Date(noon + muhurta / 2)],
        };
    };

    if (typeof document === "undefined") { module.exports = { panchangFor }; return; }

    // the sky right now, for the hero's orrery (panchang-hero.js)
    window.pcSkyNow = () => {
        const t = A.MakeTime(new Date()), sl = sun(t), ml = moon(t), ay = ayan(t);
        return { sun: norm(sl - ay), moon: norm(ml - ay), elong: norm(ml - sl), tithi: tithiName(Math.floor(ANGA.tithi(t))), nakshatra: NAK[Math.floor(ANGA.nakshatra(t))], moonSign: RASHI[Math.floor(norm(ml - ay) / 30)] };
    };

    // ─── Page ───────────────────────────────────────────────────────────────────────────
    const $ = s => document.querySelector(s);

    // the home page's box: today's panchang for Delhi. In another language the names are in data-names (tools/make-lang-pages.mjs):
    // Shukla, Krishna, 14 tithis, Purnima, Amavasya, Delhi, 12 signs, 27 nakshatras
    const box = $("[data-panchang-now]");
    if (box) {
        const sky = window.pcSkyNow(), i = Math.floor(sky.elong / 12), first = s => s.split("|")[0];
        const n = box.dataset.names?.split("|") || ["Shukla", "Krishna", ...TITHI.map(first), "Purnima", "Amavasya", "Delhi", ...RASHI.map(first), ...NAK.map(first)];
        const day = panchangFor(new Date(Date.now() + IST).toISOString().slice(0, 10), 28.6139, 77.209);
        const at = d => d.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).toUpperCase();
        const range = ([a, b]) => `<bdi dir="ltr">${at(a)} – ${at(b)}</bdi> (${n[18]})`;
        const cells = box.querySelectorAll("b");
        cells[0].textContent = i % 15 === 14 ? n[i < 15 ? 16 : 17] : `${n[+(i >= 15)]} ${n[2 + i % 15]}`;
        cells[1].textContent = `${n[31 + Math.floor(sky.moon / (360 / 27))]} (${n[19 + Math.floor(sky.moon / 30)]})`;
        cells[2].innerHTML = range(day.abhijit);
        cells[3].innerHTML = range(day.rahu);
    }

    if (!$("#pc-date")) return; // service pages load this file only for pcSkyNow (their hero orrery)
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const en = s => s.split("|")[0], hi = s => s.split("|")[1];
    const fmt = (d, base) => {
        if (!d) return "—";
        const time = d.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });
        // a time on a later calendar day than the page's date gets its date, so "till 3:10 AM" is not misread
        const day = x => new Date(+x + IST).toISOString().slice(0, 10);
        return base && day(d) !== base ? `${time}, ${d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" })}` : time;
    };
    const span = ([a, b], base) => `${fmt(a, base)} – ${fmt(b, base)}`;
    const todayIST = () => new Date(Date.now() + IST).toISOString().slice(0, 10);
    const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };

    // live clock in the hero (script.js fills #clock)
    const dateIn = $("#pc-date"), citySel = $("#pc-city");
    dateIn.value = todayIST();
    const savedCity = store("as-pc-city");
    if (savedCity && [...citySel.options].some(o => o.value === savedCity)) citySel.value = savedCity;

    const angaCard = (label, icon, list, base) => {
        const c = el("article", "pc-anga");
        const head = el("div", "pc-anga-head");
        head.append(el("i", `ph ${icon}`), el("span", null, label));
        const [first, ...rest] = list;
        c.append(head, el("b", null, en(first.name)), el("span", "pc-hi", hi(first.name)), el("small", null, `till ${fmt(first.end, base)}`));
        if (rest.length) c.append(el("small", "pc-next", "then " + rest.map(r => en(r.name)).join(", then ")));
        return c;
    };
    const timeRow = (label, note, range, base, kind) => {
        const r = el("div", `pc-time pc-${kind}`);
        const t = el("div");
        t.append(el("b", null, label), el("small", null, note));
        r.append(t, el("span", null, span(range, base)));
        return r;
    };

    const renderPanchang = () => {
        const out = $("#pc-out");
        const base = dateIn.value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(base)) return;
        const [lat, lon] = citySel.value.split(",").map(Number);
        let p;
        try { p = panchangFor(base, lat, lon); }
        catch (e) {
            console.error("[panchang]", e);
            out.replaceChildren(el("p", "pc-error", "Could not calculate the Panchang for this date. Please pick another date."));
            return;
        }
        const city = citySel.options[citySel.selectedIndex].text;
        const dateText = new Date(base + "T12:00:00Z").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
        $("#pc-title").textContent = `${dateText} · ${city}`;
        $("#pc-vaar").textContent = `${en(p.vaar)} · ${hi(p.vaar)} · ${en(p.paksha)}`;

        // sun strip: sunrise → sunset, with today's sun marked on the arc
        const sunBox = el("div", "pc-sun");
        const now = Date.now();
        const f = base === todayIST() ? Math.min(1, Math.max(0, (now - p.sunrise) / (p.sunset - p.sunrise))) : null;
        sunBox.innerHTML = `<svg viewBox="0 0 300 120" aria-hidden="true"><path d="M20 110 A130 100 0 0 1 280 110" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="3 6"/>${
            f == null ? "" : `<circle cx="${150 - 130 * Math.cos(Math.PI * f)}" cy="${110 - 100 * Math.sin(Math.PI * f)}" r="9" class="pc-sun-dot"/>`}</svg>`;
        const facts = el("div", "pc-sun-facts");
        [["Sunrise", "ph-sun-horizon", p.sunrise], ["Sunset", "ph-moon-stars", p.sunset], ["Moonrise", "ph-moon", p.moonrise], ["Moonset", "ph-moon", p.moonset]].forEach(([l, i, v]) => {
            const d = el("div");
            d.append(el("i", `ph ${i}`), el("small", null, l), el("b", null, fmt(v, base)));
            facts.append(d);
        });
        const signs = el("p", "pc-signs", `Sun in ${en(p.sunSign)} (${hi(p.sunSign)}) · Moon in ${en(p.moonSign)} (${hi(p.moonSign)})`);
        sunBox.append(facts, signs);

        const angas = el("div", "pc-angas");
        angas.append(
            angaCard("Tithi", "ph-moon-stars", p.tithi, base),
            angaCard("Nakshatra", "ph-star-four", p.nakshatra, base),
            angaCard("Yoga", "ph-infinity", p.yoga, base),
            angaCard("Karana", "ph-circle-half", p.karana, base),
        );

        const times = el("div", "pc-times");
        times.append(
            timeRow("Abhijit Muhurat", "Auspicious midday window", p.abhijit, base, "good"),
            timeRow("Rahu Kaal", "Avoid starting new work", p.rahu, base, "bad"),
            timeRow("Yamaganda", "Inauspicious period", p.yamaganda, base, "bad"),
            timeRow("Gulika Kaal", "Inauspicious period", p.gulika, base, "bad"),
        );
        out.replaceChildren(sunBox, angas, times);
    };

    const shift = n => {
        const d = new Date(dateIn.value + "T12:00:00Z");
        if (isNaN(d)) return;
        d.setUTCDate(d.getUTCDate() + n);
        dateIn.value = d.toISOString().slice(0, 10);
        renderPanchang();
    };
    $("#pc-prev").addEventListener("click", () => shift(-1));
    $("#pc-next").addEventListener("click", () => shift(1));
    $("#pc-today").addEventListener("click", () => { dateIn.value = todayIST(); renderPanchang(); });
    dateIn.addEventListener("change", renderPanchang);
    citySel.addEventListener("change", () => { store("as-pc-city", citySel.value); renderPanchang(); });
    renderPanchang();

    // ─── Rashifal ───────────────────────────────────────────────────────────────────────
    const SIGNS = [
        ["Aries", "♈\uFE0E", "Mesh"], ["Taurus", "♉\uFE0E", "Vrishabh"], ["Gemini", "♊\uFE0E", "Mithun"], ["Cancer", "♋\uFE0E", "Kark"],
        ["Leo", "♌\uFE0E", "Simha"], ["Virgo", "♍\uFE0E", "Kanya"], ["Libra", "♎\uFE0E", "Tula"], ["Scorpio", "♏\uFE0E", "Vrishchik"],
        ["Sagittarius", "♐\uFE0E", "Dhanu"], ["Capricorn", "♑\uFE0E", "Makar"], ["Aquarius", "♒\uFE0E", "Kumbh"], ["Pisces", "♓\uFE0E", "Meen"],
    ];
    // on localhost the backend's CORS refuses the page, so local dev goes through tools/dev-api-proxy.mjs
    const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
        ? "http://localhost:3011/v1/horoscope/daily"
        : "https://app-backend-production-a782.up.railway.app/v1/horoscope/daily";
    const picker = $("#rf-signs"), card = $("#rf-card");
    let sign = SIGNS.some(s => s[0] === store("as-rf-sign")) ? store("as-rf-sign") : "Aries";
    let data = null, loadedLang = null;

    SIGNS.forEach(([name, glyph, hindi]) => {
        const b = el("button", "rf-sign");
        b.type = "button";
        b.dataset.sign = name;
        b.setAttribute("aria-pressed", "false");
        b.append(el("span", "rf-glyph", glyph), el("b", null, name), el("small", null, hindi));
        b.addEventListener("click", () => { sign = name; store("as-rf-sign", name); renderSign(); });
        picker.append(b);
    });

    const renderSign = () => {
        picker.querySelectorAll(".rf-sign").forEach(b => b.setAttribute("aria-pressed", b.dataset.sign === sign ? "true" : "false"));
        if (!data) return;
        const h = data.horoscopes.find(x => String(x.englishName).trim().toLowerCase() === sign.toLowerCase());
        const [, glyph, hindi] = SIGNS.find(s => s[0] === sign);
        if (!h) { card.replaceChildren(el("p", "pc-error", "Today's reading for this sign is not available yet. Please check back soon.")); return; }
        const head = el("div", "rf-head");
        const title = el("div");
        title.append(el("h3", null, `${sign} · ${hindi}`), el("small", null, new Date(data.date + "T12:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })));
        head.append(el("span", "rf-big", glyph), title);
        if (h.mood) head.append(el("span", "rf-mood", h.mood));
        const areas = el("div", "rf-areas");
        [["Love", "ph-heart", h.love], ["Career", "ph-briefcase", h.career], ["Health", "ph-heartbeat", h.health]].forEach(([l, i, v]) => {
            if (!v) return;
            const a = el("div", "rf-area");
            const t = el("b");
            t.append(el("i", `ph ${i}`), " " + l);
            a.append(t, el("p", null, v));
            areas.append(a);
        });
        const lucky = el("div", "rf-lucky");
        [["Lucky colour", h.luckyColor], ["Lucky number", h.luckyNumber], ["Lucky time", h.luckyTime]].forEach(([l, v]) => {
            if (v == null || v === "") return;
            const d = el("div");
            d.append(el("small", null, l), el("b", null, String(v)));
            lucky.append(d);
        });
        const more = el("a", "rf-more", `Full ${sign} rashifal with remedy and FAQs →`);
        more.href = `/rashifal/${sign.toLowerCase()}`;
        card.replaceChildren(head, el("p", "rf-pred", h.prediction || ""), areas, lucky, more);
    };

    const loadHoroscope = () => {
        const lang = document.documentElement.lang || "en";
        if (lang === loadedLang) return;
        loadedLang = lang;
        card.replaceChildren(el("div", "rf-skel"), el("div", "rf-skel"), el("div", "rf-skel rf-skel--short"));
        fetch(`${API}?lang=${encodeURIComponent(lang)}`)
            .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then(d => {
                if (!d || !Array.isArray(d.horoscopes)) throw new Error("No horoscope in the answer");
                if (lang !== loadedLang) return;
                data = d;
                renderSign();
            })
            .catch(e => {
                console.error("[rashifal]", e);
                if (lang !== loadedLang) return;
                loadedLang = null;
                const retry = el("button", "btn btn-outline btn-sm", "Try again");
                retry.type = "button";
                retry.addEventListener("click", loadHoroscope);
                const box = el("div", "pc-error");
                box.append(el("p", null, navigator.onLine === false ? "You seem to be offline. Connect to the internet to see today's Rashifal." : "Could not load today's Rashifal. Please try again."), retry);
                card.replaceChildren(box);
            });
    };
    renderSign();
    loadHoroscope();
    // the language menu (i18n.js) sets <html lang>; readings follow it
    new MutationObserver(loadHoroscope).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
