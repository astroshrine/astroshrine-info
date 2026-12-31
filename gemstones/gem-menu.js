// Gemstones menu in the header: an item marked <li class="has-mega" data-gem-menu> gets a panel with the AstroGems
// store and the categories of gemstones and astro products; a click on a category opens its list (one at a time).
// An item with an article opens /gemstones/<slug>; one without opens its product on the store. Same panel as the Pujas
// menu (pujas/puja-menu.css). Data: /gemstones/menu.json, made by tools/make-gems.mjs. On phones the link opens /gemstones.
(() => {
    const items = [...document.querySelectorAll("li[data-gem-menu]")];
    if (!items.length) return;
    const here = location.pathname.replace(/\.html$/, "").replace(/\/+$/, "").replace(/^\/[a-z]{2}(?=\/gemstones(\/|$))/, "");   // without the language
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    let data = null, openCat = null;

    const render = () => {
        if (!data) return;
        const lang = document.documentElement.lang, code = data.categories[0].names[lang] ? lang : "en", pre = code === "hi" ? "" : "/" + code;
        if (openCat === null) openCat = (data.items.find(p => p.slug && "/gemstones/" + p.slug === here) || {}).cat || "";
        const html = `<a class="mg-temple" href="${data.store}" target="_blank" rel="noopener"><b>${esc(data.ui.store[code])}</b><em>${esc(data.ui.storeOpen[code])}</em></a>`
            + data.categories.map(c => {
                const list = data.items.filter(p => p.cat === c.key), open = c.key === openCat;
                return `<div class="mg-cat${open ? " open" : ""}"><button type="button" class="mg-cat-btn" data-cat="${c.key}" aria-expanded="${open}"><span>${esc(c.names[code])}</span><small>${list.length}</small><i class="ph ph-caret-down" aria-hidden="true"></i></button>`
                    + `<div class="mg-list">${list.map(p => {
                        const path = p.slug ? "/gemstones/" + p.slug : null, to = path && (p.names[code] ? pre : "/en") + path;   // the page in this language
                        return `<a class="mg-p" href="${to || p.shop || pre + "/gemstones#" + p.cat}"${path || !p.shop ? "" : ' target="_blank" rel="noopener"'}${path === here ? ' aria-current="page"' : ""}><span>${esc(p.names[code] || p.names.en)}</span></a>`;
                    }).join("")}</div></div>`;
            }).join("")
            + `<a class="mg-all" href="${pre}/gemstones">${esc(data.ui.all[code])}</a>`;
        items.forEach(li => { li.querySelector(".mega").innerHTML = html; li.querySelector("a").setAttribute("href", pre + "/gemstones"); });
    };

    items.forEach(li => {
        const a = li.querySelector("a");
        const panel = document.createElement("div");
        panel.className = "mega";
        panel.setAttribute("data-no-i18n", "");
        panel.setAttribute("translate", "no");
        li.append(panel);
        a.setAttribute("aria-haspopup", "true");
        a.setAttribute("aria-expanded", "false");
        a.addEventListener("click", e => {
            if (matchMedia("(max-width:960px)").matches) return;
            e.preventDefault();
            e.stopPropagation();
            const open = li.classList.toggle("open");
            a.setAttribute("aria-expanded", open ? "true" : "false");
        });
        panel.addEventListener("click", e => {
            e.stopPropagation();
            const btn = e.target.closest(".mg-cat-btn");
            if (!btn) return;
            openCat = openCat === btn.dataset.cat ? "" : btn.dataset.cat;
            render();
            const opened = panel.querySelector(".mg-cat.open .mg-cat-btn");
            (opened || panel.querySelector(`[data-cat="${btn.dataset.cat}"]`)).focus();
        });
        document.addEventListener("click", () => { li.classList.remove("open"); a.setAttribute("aria-expanded", "false"); });
        document.addEventListener("keydown", e => { if (e.key === "Escape" && li.classList.contains("open")) { li.classList.remove("open"); a.setAttribute("aria-expanded", "false"); a.focus(); } });
    });

    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    fetch("/gemstones/menu.json").then(r => r.json()).then(d => { data = d; render(); }).catch(() => {});
})();
