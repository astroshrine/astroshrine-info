// Fills the Horoscope (English) and Rashifal (Hindi) pages (built by tools/make-rashifal.mjs) with yesterday's, today's or tomorrow's readings (data-day) from the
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
    // a Hindi page (data-lang="hi") always shows Hindi readings and Hindi words; other pages follow the language menu
    const pageLang = (reading || document.querySelector(".rs-index"))?.dataset.lang || null;
    const HI = pageLang === "hi";

    // yesterday, today or tomorrow, as the page says; the readings change at midnight IST
    const dayKey = (reading || document.querySelector(".rs-index"))?.dataset.day || "today";
    const W = {
        yesterday: { offset: -1, Hing: "Beete kal ka", day: "yesterday", days: "yesterday's", Days: "Yesterday's", hiKa: "बीते कल का" },
        today: { offset: 0, Hing: "Aaj ka", day: "today", days: "today's", Days: "Today's", hiKa: "आज का" },
        tomorrow: { offset: 1, Hing: "Kal ka", day: "tomorrow", days: "tomorrow's", Days: "Tomorrow's", hiKa: "कल का" },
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
    // the same words for the Hindi pages
    const REMEDY_HI = [
        "उगते सूर्य को जल (अर्घ्य) अर्पित करें और 11 बार “ॐ सूर्याय नमः” का जाप करें।",
        "शिवलिंग पर जल या कच्चा दूध चढ़ाएँ और 11 बार “ॐ नमः शिवाय” का जाप करें।",
        "एक बार हनुमान चालीसा का पाठ करें और हनुमान जी को थोड़ा गुड़ अर्पित करें।",
        "गणेश जी को दूर्वा अर्पित करें, या गाय को हरी मूंग या हरा चारा खिलाएँ।",
        "हल्दी का छोटा तिलक लगाएँ और 11 बार “ॐ बृहस्पतये नमः” का जाप करें।",
        "माँ लक्ष्मी को सफ़ेद मिठाई या खीर का भोग लगाएँ और परिवार के साथ बाँटें।",
        "शाम को पीपल के पेड़ के नीचे तिल के तेल का दीया जलाएँ, या काले तिल का दान करें।",
    ];
    const HOUSE_HI = [
        ["शुभ", "चंद्रमा आपकी अपनी राशि में है: भावनाएँ स्पष्ट हैं और निजी कामों व नई शुरुआत के लिए ऊर्जा अच्छी है।"],
        ["मिला-जुला", "चंद्रमा आपके दूसरे भाव में है: परिवार, भोजन और धन पर ध्यान रहेगा। नरमी से बोलें और सोच-समझकर ख़र्च करें।"],
        ["शुभ", "चंद्रमा आपके तीसरे भाव में है: साहस और मेहनत का फल मिलता है। छोटी यात्रा, लेखन और बातचीत के लिए अच्छा।"],
        ["सावधानी", "चंद्रमा आपके चौथे भाव में है: घर और माँ पर ध्यान रहेगा और मन बेचैन हो सकता है। दिन को सरल रखें।"],
        ["मिला-जुला", "चंद्रमा आपके पाँचवें भाव में है: संतान, पढ़ाई और प्रेम पर ध्यान रहेगा। जल्दबाज़ी के फ़ैसलों और जोखिम से बचें।"],
        ["शुभ", "चंद्रमा आपके छठे भाव में है: काम निपटाने, क़र्ज़ और सेहत की दिनचर्या के लिए अच्छा। विरोधी शांत रहते हैं।"],
        ["शुभ", "चंद्रमा आपके सातवें भाव में है: साझेदारी और मुलाक़ातों के लिए अनुकूल। जीवनसाथी के साथ समय के लिए अच्छा।"],
        ["सावधानी", "चंद्रमा आपके आठवें भाव में है, जिसे चंद्राष्टम कहते हैं: परंपरा से धैर्य का दिन। बड़ी नई शुरुआत टालें और सावधानी से वाहन चलाएँ।"],
        ["मिला-जुला", "चंद्रमा आपके नौवें भाव में है: आस्था, बड़ों और लंबी योजनाओं पर ध्यान रहेगा। प्रार्थना और सीखने के लिए अच्छा दिन।"],
        ["शुभ", "चंद्रमा आपके दसवें भाव में है: काम और प्रतिष्ठा के लिए अनुकूल। ज़रूरी काम पूरे करने के लिए अच्छा।"],
        ["शुभ", "चंद्रमा आपके ग्यारहवें भाव में है: लाभ और मित्रों के लिए अनुकूल। चंद्रमा के सबसे अच्छे स्थानों में से एक।"],
        ["सावधानी", "चंद्रमा आपके बारहवें भाव में है: ख़र्च और आराम पर ध्यान रहेगा। प्रार्थना और नींद के लिए अच्छा, बड़े ख़र्च के लिए नहीं।"],
    ];
    const SIGNS_HI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];
    const ORD_HI = ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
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
        const grade = HOUSE[house(am) - 1][0]; // the English rating picks the colour on both pages
        const [rating, text] = (HI ? HOUSE_HI : HOUSE)[house(am) - 1];
        const box = el("div");
        const head = el("p", "rs-moon-head");
        head.append(el("span", `rs-rate rs-rate--${grade === "Favourable" ? "good" : grade === "Mixed" ? "mid" : "low"}`, rating),
            el("b", null, HI ? `चंद्रमा ${SIGNS_HI[am]} राशि में, आपके ${ORD_HI[house(am) - 1]} भाव में` : `Moon in ${SIGNS[am]}, your ${ordinal(house(am))} house`));
        box.append(head, el("p", null, text));
        if (pm !== am) box.append(el("p", "rs-small", HI
            ? `दिन में आगे (शाम 6 बजे IST तक) चंद्रमा ${SIGNS_HI[pm]} राशि, आपके ${ORD_HI[house(pm) - 1]} भाव में चला जाता है: ${HOUSE_HI[house(pm) - 1][1].replace(/^[^:]*: /, "")}`
            : `The Moon moves into ${SIGNS[pm]}, your ${ordinal(house(pm))} house, later in the day (by 6 PM IST): ${HOUSE[house(pm) - 1][1].replace(/^The Moon is in your \S+ house: /, "").replace(/^The Moon is in your own sign: /, "")}`));
        fill("moon", box);
    };
    const ordinal = n => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");

    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    // the first match gets the nodes themselves (keeping their listeners), any other match a copy
    const fill = (field, ...nodes) => document.querySelectorAll(`.rs-fill[data-field="${field}"]`).forEach((f, i) =>
        f.replaceChildren(...nodes.map(n => typeof n === "string" ? n : i ? n.cloneNode(true) : n)));
    const prettyDate = d => new Date(d + "T12:00:00Z").toLocaleDateString(HI ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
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
        if (!h) { showError(HI ? `इस राशि का ${W.hiKa} राशिफल अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद देखें।` : `${W.Days} reading for this sign is not available yet. Please check back soon.`, false); return; }
        const weekday = new Date(data.date + "T12:00:00Z").getUTCDay();

        const overview = el("div");
        const lead = el("p", "rs-lead");
        lead.append(el("b", null, HI ? `${W.hiKa} ${reading.dataset.hindi} राशिफल, ${date}: ` : `${W.Hing} ${hinglish} rashifal, ${date}: `), h.prediction || "");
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
        fill("remedy", (HI ? REMEDY_HI : REMEDY)[weekday]);
        try { renderMoon(data.date); } catch (e) { console.error("[rashifal] moon", e); fill("moon", "—"); }
        if (HI) {
            const hi = reading.dataset.hindi;
            fill("faqNumber", h.luckyNumber != null ? `${date} को ${hi} राशि का शुभ अंक ${h.luckyNumber} है।` : "शुभ अंक अभी उपलब्ध नहीं है।");
            fill("faqColor", h.luckyColor ? `${date} को ${hi} राशि का शुभ रंग ${h.luckyColor} है।` : "शुभ रंग अभी उपलब्ध नहीं है।");
            fill("faqCareer", h.career ? `${hi} राशि (${W.hiKa} दिन): ${h.career}` : "करियर का राशिफल अभी उपलब्ध नहीं है।");
            return;
        }
        fill("faqNumber", h.luckyNumber != null ? `The lucky number for ${hinglish} rashi (${sign}) ${W.day}, ${date}, is ${h.luckyNumber}.` : `${W.Days} lucky number is not available yet.`);
        fill("faqColor", h.luckyColor ? `The lucky color for ${sign} ${W.day}, ${date}, is ${h.luckyColor}.` : `${W.Days} lucky color is not available yet.`);
        fill("faqCareer", h.career ? `For ${hinglish} Rashi ${W.day}: ${h.career}` : `${W.Days} career reading is not available yet.`);
    };

    const showError = (message, canRetry) => {
        // the page was written with this day's readings (tools/daily-rashifal.mjs): keep them rather than an error
        if ((reading || document.querySelector(".rs-index"))?.dataset.date === wanted) return;
        const box = el("div", "pc-error");
        box.append(el("p", null, message));
        if (canRetry) {
            const retry = el("button", "btn btn-outline btn-sm", HI ? "फिर से कोशिश करें" : "Try again");
            retry.type = "button";
            retry.addEventListener("click", load);
            box.append(retry);
        }
        if (reading) {
            fill("overview", box);
            ["career", "love", "health", "luckyNumber", "luckyColor", "luckyTime", "mood", "remedy", "faqNumber", "faqColor", "faqCareer"].forEach(f => fill(f, "—"));
            try { renderMoon(wanted); } catch (e) { fill("moon", "—"); }
        } else {
            const host = document.querySelector(".rs-index");
            host.querySelector(".pc-error")?.remove();
            host.prepend(box);
        }
    };

    let loadedLang = null;
    function load() {
        const lang = pageLang || document.documentElement.lang || "en";
        if (lang === loadedLang) return;
        loadedLang = lang;
        fetch(`${API}?lang=${encodeURIComponent(lang)}${W.offset ? `&date=${wanted}` : ""}`)
            .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then(d => {
                if (!d || !Array.isArray(d.horoscopes)) throw new Error("No horoscope in the answer");
                if (lang !== loadedLang) return;
                // the backend serves an older day when the asked one is not made yet: never show that as the asked day's
                if (W.offset && d.date !== wanted) { loadedLang = null; showError(HI ? `${W.hiKa} राशिफल अभी तैयार नहीं है। कृपया थोड़ी देर बाद देखें।` : `${W.Days} Rashifal is not ready yet. Please check back in a little while.`, true); return; }
                document.querySelector(".rs-index .pc-error")?.remove();
                render(d);
            })
            .catch(e => {
                console.error("[rashifal]", e);
                if (lang !== loadedLang) return;
                loadedLang = null;
                const offline = navigator.onLine === false;
                showError(HI ? (offline ? `आप ऑफ़लाइन लगते हैं। ${W.hiKa} राशिफल देखने के लिए इंटरनेट से जुड़ें।` : `${W.hiKa} राशिफल लोड नहीं हो सका। कृपया फिर से कोशिश करें।`)
                    : offline ? `You seem to be offline. Connect to the internet to see ${W.days} Rashifal.` : `Could not load ${W.days} Rashifal. Please try again.`, true);
            });
    }
    load();
    // the language menu (i18n.js) sets <html lang>; readings follow it
    if (!pageLang) new MutationObserver(load).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
