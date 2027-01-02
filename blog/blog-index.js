// Blog index (/blog): cards further down the page rise in as they scroll into view, and on a mouse a soft gold light
// follows the pointer over a card. Nothing happens for visitors who ask for reduced motion, and the cards stay
// visible if this file does not load. (The newest-first order is done by the one-line script after the grid.)
(() => {
    const grid = document.querySelector(".b-grid");
    if (!grid) return;

    // Posts written in English or Hindi show in every language (blog-i18n.js translates them, with Google Translate
    // where there is no translation file). A post written in another language (the FutureForYou posts in Kannada,
    // Gujarati and so on, mostly copies of Hindi posts) shows only when that language is chosen, so the list has no
    // look-alike cards. Hidden ones get data-off. The card's language is its data-lang if it has one, else it
    // is read from the script of its title, so newly imported posts need nothing extra. Devanagari is Hindi unless the
    // title has Marathi-only letters or words. blog-i18n.js sends "blog-lang" when the visitor picks a language.
    const SCRIPTS = [["kn", /[\u0C80-\u0CFF]/g], ["gu", /[\u0A80-\u0AFF]/g], ["pa", /[\u0A00-\u0A7F]/g],
        ["or", /[\u0B00-\u0B7F]/g], ["ta", /[\u0B80-\u0BFF]/g], ["te", /[\u0C00-\u0C7F]/g], ["ml", /[\u0D00-\u0D7F]/g],
        ["bn", /[\u0980-\u09FF]/g], ["hi", /[\u0900-\u097F]/g], ["en", /[A-Za-z]/g]];
    const MARATHI = /ळ|आणि|आहे|च्या|मध्ये|साठी|नाही|कसे|काय /;
    const ASSAMESE = /[\u09F0\u09F1]/; // ৰ ৱ: letters only Assamese uses in the Bengali script
    const langOf = card => {
        if (card.dataset.lang) return card.dataset.lang;
        const t = (card.querySelector("h2") || card).textContent || "";
        let best = "en", most = 0;
        for (const [code, re] of SCRIPTS) {
            const n = (t.match(re) || []).length;
            if (n > most) { best = code; most = n; }
        }
        if (best === "hi" && MARATHI.test(t)) best = "mr";
        if (best === "bn" && ASSAMESE.test(t)) best = "as";
        return (card.dataset.lang = best);
    };
    let lang = "en";
    try { const s = localStorage.getItem("as-lang"); if (s) lang = s; } catch (e) {}
    // a post in the slider is not shown a second time in the list
    const pinned = new Set([...document.querySelectorAll(".b-pin h2 a")].map(a => a.getAttribute("href")));
    const isPinned = c => pinned.has((c.querySelector("a") || c).getAttribute("href"));
    const fits = c => { const l = langOf(c); return !isPinned(c) && (l === "en" || l === "hi" || l === lang); };

    // Newest 48 cards first; "Show more posts" reveals the next 48. Every card stays in the HTML for search engines.
    // The cards of the chosen language are moved to the front, so the newest of them comes first.
    const all = [...grid.querySelectorAll(".b-card")];
    // www.astroshrine.in serves the list in pages of 48 (tools/make-blog-pages.mjs), already in order. When a language with
    // posts of its own is chosen, the newest of them go on top of the first page.
    const listPage = document.body.dataset.blogPage;
    if (listPage) {
        const own = (document.body.dataset.blogLangs || "").split(" ");
        let asked = "";
        const showOwn = async code => {
            asked = code;
            grid.querySelectorAll(".b-own").forEach(c => c.remove());
            if (listPage !== "1" || !own.includes(code)) return;
            const html = await fetch(`/blog/page/${code}/1`).then(r => r.ok ? r.text() : "").catch(() => "");
            if (asked !== code || !html) return;
            const cards = [...new DOMParser().parseFromString(html, "text/html").querySelectorAll(".b-card")].slice(0, 12);
            cards.forEach(c => c.classList.add("b-own"));
            grid.prepend(...cards);
        };
        document.addEventListener("blog-lang", e => { if (e.detail !== asked) showOwn(e.detail); });
    }
    const count = document.querySelector(".b-count");
    if (count && !listPage) { count.textContent = `${all.length.toLocaleString("en-IN")} articles`; count.hidden = false; }
    const PAGE = 48;
    let shown = PAGE;
    const more = document.createElement("button");
    more.type = "button";
    more.className = "b-more";
    more.textContent = "Show more posts";
    grid.after(more);
    const showPage = () => {
        const yes = all.filter(fits);
        const no = all.filter(c => !fits(c));
        grid.append(...yes, ...no);
        yes.forEach((c, i) => { c.hidden = i >= shown; });
        yes.forEach(c => c.removeAttribute("data-off"));
        no.forEach(c => { c.hidden = true; c.setAttribute("data-off", ""); });
        more.hidden = shown >= yes.length;
    };
    more.addEventListener("click", () => { shown += PAGE; showPage(); });
    document.addEventListener("blog-lang", e => {
        if (listPage || e.detail === lang) return;
        lang = e.detail;
        shown = PAGE;
        showPage();
    });
    if (listPage) more.remove();
    else showPage();

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The pinned posts slider: swipe it, or use the arrows and dots. It moves on by itself every 6 seconds, but not
    // while the pointer or keyboard is on it, not off screen, and not again once the visitor has moved it.
    const pins = document.querySelector(".b-pins");
    const track = pins && pins.querySelector(".b-pins-track");
    const slides = track ? [...track.children] : [];
    if (slides.length > 1) {
        const nav = document.createElement("div");
        nav.className = "b-pins-nav notranslate";
        const button = (cls, label, text, fn) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = cls;
            b.setAttribute("aria-label", label);
            b.textContent = text;
            b.addEventListener("click", () => { stop(); fn(); });
            nav.append(b);
            return b;
        };
        let timer = 0, seen = false, held = false;
        const at = () => Math.round(track.scrollLeft / track.clientWidth);
        const go = i => track.scrollTo({ left: ((i + slides.length) % slides.length) * track.clientWidth, behavior: still ? "auto" : "smooth" });
        const stop = () => { clearInterval(timer); timer = -1; };
        button("b-pins-arrow", "Previous post", "\u2039", () => go(at() - 1));
        const dots = slides.map((s, i) => button("b-pins-dot", `Post ${i + 1} of ${slides.length}`, "", () => go(i)));
        button("b-pins-arrow", "Next post", "\u203A", () => go(at() + 1));
        const mark = () => {
            const now = at();
            dots.forEach((d, i) => d.setAttribute("aria-current", i === now ? "true" : "false"));
            slides.forEach((s, i) => { s.inert = i !== now; });
        };
        track.addEventListener("scroll", mark, { passive: true });
        track.addEventListener("touchstart", () => stop(), { passive: true });
        track.addEventListener("wheel", e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { passive: true });
        addEventListener("resize", mark);
        pins.addEventListener("pointerenter", () => { held = true; });
        pins.addEventListener("pointerleave", () => { held = false; });
        pins.addEventListener("focusin", () => { held = true; });
        pins.addEventListener("focusout", () => { held = false; });
        pins.append(nav);
        mark();
        if (!still && "IntersectionObserver" in window) {
            new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }, { threshold: 0.5 }).observe(pins);
            timer = setInterval(() => { if (seen && !held && !document.hidden) go(at() + 1); }, 6000);
        }
    }

    if (still) return;
    const cards = all;

    if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(entries => entries.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.classList.add("in");
            io.unobserve(e.target);
        }), { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
        // cards per row: the grid has 6 tracks on laptops (3 cards), 4 on tablets (2), 1 on phones
        const tracks = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
        const n = tracks >= 6 ? 3 : tracks >= 4 ? 2 : 1;
        cards.forEach((c, i) => {
            // the first cards have a CSS entrance; cards already on screen are left alone
            if (i < 4 || c.getBoundingClientRect().top < innerHeight) return;
            c.style.setProperty("--d", `${(i % n) * 90}ms`);
            c.classList.add("rv");
            io.observe(c);
        });
    }

    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
        let frame = 0, last = null;
        grid.addEventListener("pointermove", e => {
            last = e;
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                const card = last.target.closest && last.target.closest(".b-card");
                if (!card) return;
                const r = card.getBoundingClientRect();
                card.style.setProperty("--mx", `${last.clientX - r.left}px`);
                card.style.setProperty("--my", `${last.clientY - r.top}px`);
            });
        });
    }
})();
