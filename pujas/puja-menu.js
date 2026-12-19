// Pujas menu in the header: a "Pujas" item marked <li class="has-mega" data-puja-menu> gets a panel with the
// Shri Mahakal Dham website and every puja bookable there, by category, each opening its article on /pujas/<slug>.
// Names come from /pujas/menu.json (made by tools/make-pujas.mjs) in the page's language (<html lang>), and follow it
// when the visitor picks another language. On phones (the folded menu) the link just opens /pujas.
(() => {
    const items = [...document.querySelectorAll("li[data-puja-menu]")];
    if (!items.length) return;
    const here = location.pathname.replace(/\.html$/, "").replace(/\/+$/, "");
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const rs = n => "₹" + Number(n).toLocaleString("en-IN");
    let data = null;

    const render = () => {
        if (!data) return;
        const code = document.documentElement.lang || "en";
        const pick = o => o[code] || o.en;
        const ui = k => pick(data.ui[k]);
        const html = `<a class="mg-temple" href="https://shrimahakaldham.com/temple" target="_blank" rel="noopener"><b>${esc(ui("temple"))}</b><em>${esc(ui("menuTempleOpen"))}</em></a>`
            + data.categories.map(c => `<div><h4>${esc(pick(c.names))}</h4>${data.pujas.filter(p => p.cat === c.key).map(p => {
                const name = pick(p.names), path = "/pujas/" + p.slug;
                return `<a class="mg-p" href="${path}" title="${esc(name)}"${path === here ? ' aria-current="page"' : ""}><span>${esc(name)}</span><small>${rs(p.price)}</small></a>`;
            }).join("")}</div>`).join("")
            + `<a class="mg-all" href="/pujas">${esc(ui("allPujas"))}</a>`;
        items.forEach(li => { li.querySelector(".mega").innerHTML = html; });
    };

    items.forEach(li => {
        const a = li.querySelector("a");
        const panel = document.createElement("div");
        panel.className = "mega";
        panel.setAttribute("data-no-i18n", "");   // its own translations, not the page's
        panel.setAttribute("translate", "no");
        li.append(panel);
        a.setAttribute("aria-haspopup", "true");
        a.setAttribute("aria-expanded", "false");
        a.addEventListener("click", e => {
            if (matchMedia("(max-width:960px)").matches) return;   // phones: go to /pujas
            e.preventDefault();
            e.stopPropagation();
            const open = li.classList.toggle("open");
            a.setAttribute("aria-expanded", open ? "true" : "false");
        });
        panel.addEventListener("click", e => e.stopPropagation());
        document.addEventListener("click", () => { li.classList.remove("open"); a.setAttribute("aria-expanded", "false"); });
        document.addEventListener("keydown", e => { if (e.key === "Escape" && li.classList.contains("open")) { li.classList.remove("open"); a.setAttribute("aria-expanded", "false"); a.focus(); } });
    });

    // follow the language menu (both i18n scripts set <html lang>)
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    fetch("/pujas/menu.json").then(r => r.json()).then(d => { data = d; render(); }).catch(() => {});
})();
