// Tells Bing which pages are new or changed, through IndexNow (https://www.indexnow.org). Run it after a deploy is live:
//
//   npm run indexnow                        pages whose sitemap <lastmod> is today (UTC)
//   npm run indexnow -- --since 2026-12-20  pages changed on or after a date
//   npm run indexnow -- --all               every page in the sitemap; only for the first run or a big move
//   add --dry to list the pages without sending them
//
// It reads the live sitemap, so a page must be in sitemap.xml with the right <lastmod>. KEY is public by design: Bing
// reads /<KEY>.txt on the site to check that the request comes from its owner.

const SITE = "https://www.astroshrine.in";
const KEY = "8447db363309235e6ea3f31cc86c670e";
const ENDPOINT = "https://www.bing.com/indexnow";
const BATCH = 10000; // IndexNow's limit for one request

const args = process.argv.slice(2);
const at = args.indexOf("--since");
const since = args.includes("--all") ? "" : at >= 0 ? args[at + 1] : new Date().toISOString().slice(0, 10);
if (since !== "" && !/^\d{4}-\d{2}-\d{2}$/.test(since ?? "")) {
    console.error("indexnow: --since needs a date like 2026-12-20");
    process.exit(1);
}

const get = async url => {
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`${url} answered ${res.status}`);
    return res.text();
};

const sitemap = await get(`${SITE}/sitemap.xml`);
const urls = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .map(([, x]) => ({ loc: x.match(/<loc>([^<]+)/)?.[1].trim(), mod: x.match(/<lastmod>([^<]+)/)?.[1].slice(0, 10) ?? "" }))
    .filter(u => u.loc?.startsWith(`${SITE}/`) && (since === "" || u.mod >= since))
    .map(u => u.loc);
console.log(`indexnow: ${urls.length} pages ${since ? `changed since ${since}` : "in the sitemap"}`);

if (args.includes("--dry")) {
    console.log(urls.join("\n"));
} else if (urls.length) {
    const live = (await get(`${SITE}/${KEY}.txt`)).trim();
    if (live !== KEY) throw new Error("the key file on the site does not match KEY; deploy it first");
    for (let i = 0; i < urls.length; i += BATCH) {
        const res = await fetch(ENDPOINT, {
            method: "POST",
            headers: { "content-type": "application/json; charset=utf-8" },
            body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls.slice(i, i + BATCH) }),
            signal: AbortSignal.timeout(60000),
        });
        console.log(`indexnow: sent ${Math.min(BATCH, urls.length - i)}, Bing answered ${res.status} ${(await res.text()).slice(0, 300)}`);
        // 200: accepted; 202: accepted, key check still pending
        if (res.status !== 200 && res.status !== 202) process.exitCode = 1;
    }
}
