// Blog index (/blog): cards further down the page rise in as they scroll into view, and on a mouse a soft gold light
// follows the pointer over a card. Nothing happens for visitors who ask for reduced motion, and the cards stay
// visible if this file does not load. (The newest-first order is done by the one-line script after the grid.)
(() => {
    const grid = document.querySelector(".b-grid");
    if (!grid || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...grid.querySelectorAll(".b-card")];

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
