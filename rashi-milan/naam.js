/* /naam-se-rashi: the rashi of a name's first syllable, from the 108 syllables in naam-data.js. Nothing typed is sent anywhere. */
(() => {
    const D = window.NAAM;
    // vowel sounds, short and long taken as one: a i u e o
    const MATRA = { "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "े": "e", "ै": "e", "ो": "o", "ौ": "o", "ॉ": "o", "ॅ": "e", "ृ": "i" };
    const VOWEL = { "अ": "a", "आ": "a", "इ": "i", "ई": "i", "उ": "u", "ऊ": "u", "ए": "e", "ऐ": "e", "ओ": "o", "औ": "o", "ऑ": "o", "ऋ": "ri" };
    const SAME = { "ब": "व", "श": "स", "ळ": "ल", "ऱ": "र" };
    const sound = s => {
        s = s.normalize("NFD").replace(/़/g, "");
        if (VOWEL[s[0]]) return VOWEL[s[0]] === "ri" ? ["र", "i"] : ["", VOWEL[s[0]]];
        return [SAME[s[0]] || s[0], MATRA[s[1]] || "a"]; // half letters (प्रि): the first consonant
    };
    const table = D.a.map(sound);
    const LATIN = [["ksh", []], ["chh", ["छ"]], ["gy", []], ["sh", ["स"]], ["kh", ["ख"]], ["gh", ["घ"]], ["ch", ["च", "छ"]], ["jh", ["झ"]], ["th", ["थ", "ठ"]], ["dh", ["ध", "ढ"]], ["ph", ["फ"]], ["bh", ["भ"]],
        ["k", ["क"]], ["q", ["क"]], ["c", ["क"]], ["g", ["ग"]], ["j", ["ज"]], ["z", ["ज"]], ["t", ["त", "ट"]], ["d", ["द", "ड"]], ["n", ["न"]], ["p", ["प"]], ["f", ["फ"]], ["b", ["व"]], ["m", ["म"]], ["y", ["य"]], ["r", ["र"]], ["l", ["ल"]], ["v", ["व"]], ["w", ["व"]], ["s", ["स"]], ["h", ["ह"]]];
    const latinVowel = s => /^(ee|i|y)/.test(s) ? "i" : /^(oo|u)/.test(s) ? "u" : /^(e|ai|ay)/.test(s) ? "e" : /^(o|au|aw)/.test(s) ? "o" : "a";
    /** [[consonant, vowel], …] the name may start with. */
    const readings = name => {
        const s = name.trim().replace(/^(श्रीमती|श्री|कु\.|mr\.?|mrs\.?|ms\.?|dr\.?|डॉ\.?)\s+/i, "");
        if (/^[\u0900-\u097F]/.test(s)) return /^(क्ष|ज्ञ)/.test(s) ? [] : [sound(s)];
        const t = s.toLowerCase();
        if (/^[aeiou]/.test(t)) return [["", latinVowel(t)]];
        const hit = LATIN.find(([k]) => t.startsWith(k));
        if (!hit) return null;
        const rest = t.slice(hit[0].length), v = rest.match(/^[^aeiouy]/) ? "a" : latinVowel(rest); // Priya: प
        return hit[1].map(c => [c, v]);
    };
    /** Index (0..107) of a sound; letters with one pada (घ, छ, ध …) stand for all their vowels. */
    const padaOf = ([c, v]) => {
        const exact = table.findIndex(x => x[0] === c && x[1] === v);
        if (exact >= 0) return exact;
        const own = table.map((x, i) => x[0] === c ? i : -1).filter(i => i >= 0);
        const rashis = new Set(own.map(i => Math.floor(i / 9)));
        return own.length && (rashis.size === 1 || c === "ज") ? own[0] : -1; // ख (no खा) and ज (जू, जे, जो) are read as Makar
    };
    const find = name => {
        const r = readings(name);
        if (!r) return null;
        const seen = new Set(), out = [];
        for (const x of r) { const p = padaOf(x); if (p >= 0 && !seen.has(Math.floor(p / 9))) { seen.add(Math.floor(p / 9)); out.push(p); } }
        return out;
    };
    if (typeof module !== "undefined") module.exports = { find };
    if (typeof document === "undefined") return;
    const form = document.getElementById("naam-form"), out = document.getElementById("naam-out");
    form.addEventListener("submit", e => {
        e.preventDefault();
        const name = form.naam.value.trim();
        out.textContent = "";
        if (!name) { out.textContent = "पहले नाम लिखें।"; return; }
        const hits = find(name);
        if (!hits || !hits.length) { out.textContent = "इस अक्षर की राशि तालिका में सीधी नहीं मिलती। नाम हिंदी में लिखकर देखें, या जन्म तारीख़ से राशि देखें।"; return; }
        if (hits.length > 1) out.append("अंग्रेज़ी से अक्षर पक्का नहीं होता, इसलिए दो राशियाँ हो सकती हैं: ");
        hits.forEach((p, i) => {
            const r = Math.floor(p / 9), b = document.createElement("b"), a = document.createElement("a");
            if (i) out.append(" या ");
            b.textContent = `${D.r[r]} राशि`;
            a.href = `/rashifal/${D.s[r]}`; a.textContent = "आज का राशिफल";
            out.append(b, ` (अक्षर ${D.a[p]}, नक्षत्र ${D.n[Math.floor(p / 4)]}, स्वामी ${D.l[r]}) `, a);
        });
    });
})();
