// What goes into the boxes of a Rashifal page in the languages under /<code>/rashifal (words: rashifal/lang/<code>.json).
// Shared by the page itself (rashifal/rashifal-lang.mjs) and the nightly writer (tools/daily-rashifal.mjs), so the two
// never drift apart. English (/horoscope) and Hindi (/rashifal) have their own words in rashifal.js.

export const SIGNS_EN = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const DAY_KEYS = ["yesterday", "today", "tomorrow"];
// the API has no readings in these: its English ones are fixed sentences, translated one by one from <code>-readings.json
export const TRANSLATED = ["ne", "ur", "sa"];

export const istDate = plus => new Date(Date.now() + 5.5 * 3600e3 + plus * 864e5).toISOString().slice(0, 10);
export const put = (text, vars) => text.replace(/\{(\w+)\}/g, (all, k) => vars[k] ?? all);
export const pretty = (pack, ymd) => `${Number(ymd.slice(8))} ${pack.months[Number(ymd.slice(5, 7)) - 1]} ${ymd.slice(0, 4)}`;
export const firstSentence = s => (String(s).match(/^.*?[.!?।۔](\s|$)/) || [s])[0].trim();

/** The English answer with every sentence in the other language; throws if a sentence is not one we know. */
export function translate(data, readings) {
    const one = s => { const t = readings[s]; if (!t) throw new Error(`no translation for "${s}"`); return t; };
    const starts = Object.keys(readings);
    return { ...data, horoscopes: data.horoscopes.map(h => {
        const a = starts.find(s => h.prediction.startsWith(s + " "));
        if (!a) throw new Error(`no translation for "${h.prediction}"`);
        return { ...h, prediction: `${one(a)} ${one(h.prediction.slice(a.length + 1))}`, love: one(h.love), career: one(h.career), health: one(h.health), mood: one(h.mood), luckyColor: one(h.luckyColor) };
    }) };
}

export const readingOf = (data, sign) => data.horoscopes.find(h => String(h.englishName).trim().toLowerCase() === sign.toLowerCase());

/** Every box of one sign's page, as plain text. */
export function fields(pack, data, i, dayKey) {
    const h = readingOf(data, SIGNS_EN[i]);
    if (!h) return null;
    const d = pretty(pack, data.date), s = pack.signs[i], g = pack.g[DAY_KEYS.indexOf(dayKey)];
    return {
        lead: `${put(pack.h1, { g, s })}, ${d}: `, prediction: h.prediction,
        career: h.career, love: h.love, health: h.health, mood: h.mood,
        luckyNumber: String(h.luckyNumber), luckyColor: h.luckyColor, luckyTime: h.luckyTime,
        remedy: pack.remedies[new Date(data.date + "T12:00:00Z").getUTCDay()],
        faqNumber: put(pack.an, { d, s, v: h.luckyNumber }), faqColor: put(pack.ac, { d, s, v: h.luckyColor }),
    };
}
