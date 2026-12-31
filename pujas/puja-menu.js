// Pujas menu in the header: a "Pujas" item marked <li class="has-mega" data-puja-menu> gets a panel with the
// Shri Mahakal Dham website, a Puja Blogs link and the categories of pujas bookable there; a click on a category opens its pujas (one
// category at a time), each opening its article on /pujas/<slug>. On a puja's page its category starts open.
// Names come from /pujas/menu.json (made by tools/make-pujas.mjs) in the page's language (<html lang>), and follow it
// when the visitor picks another language. On phones (the folded menu) the link just opens /pujas.
(() => {
    const items = [...document.querySelectorAll("li[data-puja-menu]")];
    if (!items.length) return;

    // "Kundli" after Rashifal, on every page with this header: /kundli is the kundli website (tools/server.mjs).
    const KUNDALI = { en: "Kundli", hi: "कुंडली", mr: "कुंडली", ne: "कुण्डली", sa: "कुण्डली", bn: "কুণ্ডলী", as: "কুণ্ডলী", gu: "કુંડળી",
        pa: "ਕੁੰਡਲੀ", or: "କୁଣ୍ଡଳୀ", ta: "ஜாதகம்", te: "కుండలి", kn: "ಕುಂಡಲಿ", ml: "ജാതകം", ur: "کنڈلی" };
    const kundali = items.map(item => {
        const after = [...item.parentElement.children].find(li => /\/rashifal$/.test(li.querySelector("a")?.getAttribute("href") || "")) || item;
        const li = document.createElement("li"), a = document.createElement("a");
        li.setAttribute("data-no-i18n", "");
        a.href = "/kundli"; a.target = "_blank"; a.rel = "noopener";
        li.append(a);
        after.after(li);
        return a;
    });
    const nameKundali = () => kundali.forEach(a => { a.textContent = KUNDALI[document.documentElement.lang] || KUNDALI.en; });
    nameKundali();
    new MutationObserver(nameKundali).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    const here = location.pathname.replace(/\.html$/, "").replace(/\/+$/, "").replace(/^\/[a-z]{2}(?=\/pujas(\/|$))/, "");   // without the language
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const rs = n => "₹" + Number(n).toLocaleString("en-IN");
    let data = null;
    const ORDER = ["graha", "purpose", "kundali", "info_puja", "info_dosh", "info_nakshatra"];
    let openCat = null;   // the category whose list is shown
    // the Puja Blogs link (/pujas/blogs); its posts live on shrimahakaldham.com, written in the blog dashboard
    const BLOGS = { hi: "पूजा ब्लॉग", en: "Puja Blogs", bn: "পুজো ব্লগ", mr: "पूजा ब्लॉग", gu: "પૂજા બ્લોગ", pa: "ਪੂਜਾ ਬਲੌਗ", or: "ପୂଜା ବ୍ଲଗ୍", as: "পূজা ব্লগ", ta: "பூஜை வலைப்பதிவுகள்", te: "పూజ బ్లాగులు", kn: "ಪೂಜೆ ಬ್ಲಾಗ್‌ಗಳು", ml: "പൂജ ബ്ലോഗുകൾ" };
    const BLOGS_SUB = { hi: "विधि, कथा, पर्व →", en: "Vidhi, katha, festivals →" };

    const render = () => {
        if (!data) return;
        const code = document.documentElement.lang || "en";
        const pre = code === "hi" ? "" : "/" + (data.categories[0].names[code] ? code : "en");
        const pick = o => o[code] || o.en;
        const ui = k => pick(data.ui[k]);
        if (openCat === null) openCat = (data.pujas.find(p => "/pujas/" + p.slug === here) || {}).cat || "";
        const cats = [...data.categories].sort((x, y) => ORDER.indexOf(x.key) - ORDER.indexOf(y.key));
        const html = `<a class="mg-temple" href="https://shrimahakaldham.com/temple" target="_blank" rel="noopener"><b>${esc(ui("temple"))}</b><em>${esc(ui("menuTempleOpen"))}</em></a>`
            + `<a class="mg-blogs" href="/pujas/blogs"${here === "/pujas/blogs" ? ' aria-current="page"' : ""}><b>${esc(pick(BLOGS))}</b><em>${esc(pick(BLOGS_SUB))}</em></a>`
            + cats.map(c => {
                const list = data.pujas.filter(p => p.cat === c.key), open = c.key === openCat;
                return `<div class="mg-cat${open ? " open" : ""}"><button type="button" class="mg-cat-btn" data-cat="${c.key}" aria-expanded="${open}"><span>${esc(pick(c.names))}</span><small>${list.length}</small><i class="ph ph-caret-down" aria-hidden="true"></i></button>`
                    + `<div class="mg-list">${list.map(p => {
                        const name = pick(p.names), path = "/pujas/" + p.slug, to = (p.names[code] ? pre : code === "hi" ? "" : "/en") + path;   // the page in this language
                        return `<a class="mg-p" href="${to}" title="${esc(name)}"${path === here ? ' aria-current="page"' : ""}><span>${esc(name)}</span>${p.price ? `<small>${rs(p.price)}</small>` : ""}</a>`;
                    }).join("")}</div></div>`;
            }).join("")
            + `<a class="mg-all" href="${pre}/pujas">${esc(ui("allPujas"))}</a>`;
        items.forEach(li => { li.querySelector(".mega").innerHTML = html; li.querySelector("a").setAttribute("href", pre + "/pujas"); });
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
        panel.addEventListener("click", e => {
            e.stopPropagation();
            const btn = e.target.closest(".mg-cat-btn");
            if (!btn) return;
            openCat = openCat === btn.dataset.cat ? "" : btn.dataset.cat;   // a second click closes it
            render();
            const opened = panel.querySelector(".mg-cat.open .mg-cat-btn");
            (opened || panel.querySelector(`[data-cat="${btn.dataset.cat}"]`)).focus();
        });
        document.addEventListener("click", () => { li.classList.remove("open"); a.setAttribute("aria-expanded", "false"); });
        document.addEventListener("keydown", e => { if (e.key === "Escape" && li.classList.contains("open")) { li.classList.remove("open"); a.setAttribute("aria-expanded", "false"); a.focus(); } });
    });

    // follow the language menu (both i18n scripts set <html lang>)
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    fetch("/pujas/menu.json").then(r => r.json()).then(d => { data = d; render(); }).catch(() => {});
})();
