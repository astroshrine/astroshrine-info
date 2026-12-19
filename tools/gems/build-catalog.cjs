// Builds tools/gems/gems.json from store-items.json (sold on AstroGems, with photo) + catalog.txt (information-only cards).
// Run: node tools/gems/build-catalog.cjs   (then node tools/make-gems.mjs)
const fs = require("fs"), path = require("path");
const here = __dirname, root = path.join(here, "..", "..");
const STORE_IMG = process.argv[2] || "C:/Astro shrine/GemStone-/public/products";
const store = JSON.parse(fs.readFileSync(path.join(here, "store-items.json"), "utf8"));
const old = JSON.parse(fs.readFileSync(path.join(here, "gems.json"), "utf8"));
const legacy = { "pukhraj-yellow-sapphire": 1, "manik-ruby": 2, "moti-pearl": 3, "moonga-red-coral": 4, "panna-emerald": 5, "neelam-blue-sapphire": 6, "heera-diamond": 7, "gomed-hessonite": 8, "lahsuniya-cats-eye": 9, "saat-mukhi-rudraksha": 301, "sphatik-mala": 302, "kuber-yantra": 401, "vastu-pyramid": 501 };
const storeOf = { "tulsi-mala": "tulsi-mala-with-silver-caps", "dhan-yog-bracelet": "dhan-yog-bracelet-lab-certified", "vyapar-vriddhi-yantra": "vyapar-vriddhi-yantra-frame", "seven-horses-painting": "7-horses-on-raw-pyrite-frame", "vastu-crystal-tree": "citrine-dome-tree", "ganesh-murti": "rose-quartz-ganesha-idol", "crystal-tortoise": "vastu-pyrite-tortoise-kachhua" };
const jpeg = f => { const b = fs.readFileSync(f); let i = 2; while (i < b.length) { const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + l; } };
const items = []; let next = 1000;
for (const [slug, cat, sku, hi, en] of store) {
    const file = sku + ".jpg", src = path.join(STORE_IMG, file), dst = path.join(root, "gemstones", "img", file);
    if (!fs.existsSync(dst)) fs.copyFileSync(src, dst);
    const [w, h] = jpeg(dst);
    items.push({ id: legacy[slug] || next++, slug, cat, hi, en, shop: "product/" + sku, img: [file, w, h] });
}
const seen = new Set(items.map(p => p.slug));
for (const line of fs.readFileSync(path.join(here, "catalog.txt"), "utf8").split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [cat, slug, hi, en] = line.split("|");
    if (seen.has(slug)) continue; seen.add(slug);
    items.push({ id: next++, slug, cat, hi, en, shop: storeOf[slug] ? "product/" + storeOf[slug] : null, img: null });
}
const order = old.categories.map(c => c[0]);
items.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat) || a.id - b.id);
old.items = items;
old._note = "Built by tools/gems/build-catalog.cjs from store-items.json and catalog.txt. shop is the path on the store (null: not sold there, information card only); img is the store's own photo in /gemstones/img (null: no photo).";
old.categories = old.categories.map(c => c[0] === "puja" ? ["puja", "रक्षा सूत्र, शिवलिंग, मूर्ति एवं पूजा सामग्री", "Raksha items, Shivlings, idols and puja items"] : c[0] === "rudraksha" ? ["rudraksha", "रुद्राक्ष, माला एवं जपमाला", "Rudraksha and malas"] : c);
fs.writeFileSync(path.join(here, "gems.json"), JSON.stringify(old, null, 1) + "\n");
const c = {}; items.forEach(p => c[p.cat] = (c[p.cat] || 0) + 1);
console.log(items.length, "items", c, "| with photo:", items.filter(p => p.img).length, "| on store:", items.filter(p => p.shop).length);
