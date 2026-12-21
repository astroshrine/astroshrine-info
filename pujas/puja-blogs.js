// Puja Blogs (/pujas/blogs): cards for the posts written in the blog dashboard and marked for AstroShrine. They are
// stored on shrimahakaldham.com and read from its public API, so a new or deleted post shows here at once, with no
// change to this site. Each card opens the full post on shrimahakaldham.com/blog/<slug> (one canonical copy for Google).
// The page's own strings follow <html lang> (set by the language menu); the posts are shown as written.
(() => {
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const API = (local ? "http://localhost:8090" : "https://shrimahakaldham.com") + "/api/puja-blogs?site=astroshrine&limit=60";
    const grid = document.getElementById("pbGrid");
    if (!grid) return;

    const UI = {
        home: { hi: "होम", en: "Home" },
        pujas: { hi: "पूजा", en: "Pujas" },
        title: { hi: "पूजा ब्लॉग", en: "Puja Blogs", bn: "পুজো ব্লগ", mr: "पूजा ब्लॉग", gu: "પૂજા બ્લોગ", pa: "ਪੂਜਾ ਬਲੌਗ", or: "ପୂଜା ବ୍ଲଗ୍", as: "পূজা ব্লগ", ta: "பூஜை வலைப்பதிவுகள்", te: "పూజ బ్లాగులు", kn: "ಪೂಜೆ ಬ್ಲಾಗ್‌ಗಳು", ml: "പൂജ ബ്ലോഗുകൾ" },
        lead: { hi: "पूजा विधि, कथा, पर्व और हर अनुष्ठान का अर्थ — श्री महाकाल धाम, अमलेश्वर के आचार्यों की ओर से।", en: "Puja vidhi, katha, festivals and the meaning behind every ritual — from the acharyas of Shri Mahakal Dham, Amleshwar." },
        all: { hi: "श्री महाकाल धाम पर सभी पूजा ब्लॉग →", en: "All Puja Blogs on Shri Mahakal Dham →" },
        read: { hi: "पूरा पढ़ें", en: "Read more" },
        book: { hi: "पूजा बुक करें", en: "Book puja" },
        empty: { hi: "अभी कोई पूजा ब्लॉग नहीं है। जल्द ही नए लेख आएँगे।", en: "No Puja Blogs yet. New posts are coming soon." },
        error: { hi: "पूजा ब्लॉग अभी लोड नहीं हो पाए।", en: "The Puja Blogs could not be loaded right now." },
        retry: { hi: "फिर से कोशिश करें", en: "Try again" },
    };
    const MONTHS = {
        hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
        en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    };
    const lang = () => document.documentElement.lang || "hi";
    const t = k => UI[k][lang()] || UI[k][lang() === "en" ? "en" : "hi"] || UI[k].en;
    const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "";
    const date = s => {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || "");
        if (!m) return "";
        return `${+m[3]} ${(MONTHS[lang() === "hi" ? "hi" : "en"])[+m[2] - 1]} ${m[1]}`;
    };

    let posts = null, failed = false;

    const render = () => {
        document.querySelectorAll("[data-pb]").forEach(el => { el.textContent = t(el.dataset.pb); });
        if (failed) {
            grid.innerHTML = `<div class="pb-empty"><i class="ph ph-cloud-warning" aria-hidden="true"></i><p>${esc(t("error"))}</p><button type="button" class="pb-retry">${esc(t("retry"))}</button></div>`;
            grid.querySelector(".pb-retry").addEventListener("click", load);
            return;
        }
        if (!posts) return;
        if (!posts.length) {
            grid.innerHTML = `<div class="pb-empty"><i class="ph ph-book-open-text" aria-hidden="true"></i><p>${esc(t("empty"))}</p></div>`;
            return;
        }
        grid.innerHTML = posts.map(p => {
            const url = safeUrl(p.url), img = safeUrl(p.image), puja = p.puja && safeUrl(p.puja.url) ? p.puja : null;
            return `<article class="pb-card" lang="${p.lang === "en" ? "en" : "hi"}">
  <a class="pb-img${img ? "" : " pb-img-logo"}" href="${esc(url)}" target="_blank" rel="noopener">${img ? `<img src="${esc(img)}" alt="${esc(p.title)}" loading="lazy">` : `<img src="/assets/logo-sun.jpg" alt="" loading="lazy">`}</a>
  <div class="pb-body">
    <div class="pb-meta"><span><i class="ph ph-calendar-blank" aria-hidden="true"></i> ${esc(date(p.published_at))}</span>${p.tags && p.tags[0] ? `<span class="pb-tag">${esc(p.tags[0])}</span>` : ""}</div>
    <h2><a href="${esc(url)}" target="_blank" rel="noopener">${esc(p.title)}</a></h2>
    <p>${esc(p.excerpt)}</p>
    <div class="pb-actions"><a class="pb-read" href="${esc(url)}" target="_blank" rel="noopener">${esc(t("read"))} <i class="ph ph-arrow-right" aria-hidden="true"></i></a>${puja ? `<a class="pb-book" href="${esc(puja.url)}" target="_blank" rel="noopener" title="${esc(puja.name)}"><i class="ph ph-calendar-check" aria-hidden="true"></i> ${esc(t("book"))}</a>` : ""}</div>
  </div>
</article>`;
        }).join("");
    };

    function load() {
        failed = false;
        fetch(API, { headers: { Accept: "application/json" } })
            .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(list => { posts = Array.isArray(list) ? list : []; render(); })
            .catch(() => { failed = true; render(); });
    }

    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    if (local) document.getElementById("pbMore").href = "http://localhost:8090/blog";
    render();
    load();
})();
