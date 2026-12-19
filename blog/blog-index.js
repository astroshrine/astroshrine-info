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
    const fits = c => { const l = langOf(c); return l === "en" || l === "hi" || l === lang; };

    // Newest 48 cards first; "Show more posts" reveals the next 48. Every card stays in the HTML for search engines.
    // The cards of the chosen language are moved to the front, so the newest of them is the featured card.
    const all = [...grid.querySelectorAll(".b-card")];
    const count = document.querySelector(".b-count");
    if (count) { count.textContent = `${all.length.toLocaleString("en-IN")} articles`; count.hidden = false; }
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
        if (e.detail === lang) return;
        lang = e.detail;
        shown = PAGE;
        showPage();
    });
    showPage();

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
            c.style.setProperty("--d", `${((i - 1) % n) * 90}ms`);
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
