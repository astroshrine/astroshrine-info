// The web server of www.astroshrine.in: the static site as before (npm "serve" with serve.json), plus /kundli, which is
// the kundli website (repo Kundaliweb, its own Railway service). Its requests are passed on, so the visitor stays on
// www.astroshrine.in/kundli and a new version of that website shows here by itself.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import http from "node:http";
import https from "node:https";
import { makeBlogPages } from "./make-blog-pages.mjs";

const PORT = Number(process.env.PORT) || 3000;
const SITE_PORT = PORT === 3999 ? 3998 : 3999;   // "serve", reachable only on this machine
const KUNDLI = new URL(process.env.KUNDLI_ORIGIN || "https://kundaliweb-production.up.railway.app");
const isKundli = url => /^\/kundli(?=[/?]|$)/.test(url);

// /blog is the first of the light pages the post list is split into; if they cannot be written, it is the full list as before
let blogPages = false;
try {
    const { posts, pages } = makeBlogPages();
    blogPages = true;
    console.log(`blog: ${posts} posts on ${pages} pages`);
} catch (e) { console.error(`blog pages not made, /blog shows the full list: ${e.stack}`); }
const isBlog = url => /^\/blog\/?(?=\?|$)/.test(url);

const agents = { "http:": new http.Agent({ keepAlive: true }), "https:": new https.Agent({ keepAlive: true }) };
// headers that belong to one connection only
const HOP = ["connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te", "trailer", "transfer-encoding", "upgrade"];
const clean = headers => Object.fromEntries(Object.entries(headers).filter(([k]) => !HOP.includes(k)));

// A page request whose connection was cut or refused is asked again a few times before the visitor sees a message.
// (A kept-alive connection can close just as it is used again.) Only GET and HEAD: they carry no data and change nothing.
const AGAIN = ["ECONNRESET", "ECONNREFUSED", "EPIPE"];
const pass = (req, res, base, headers, failText, tries = 4) => {
    const up = (base.protocol === "https:" ? https : http).request({
        protocol: base.protocol, hostname: base.hostname, port: base.port, agent: agents[base.protocol],
        method: req.method, path: req.url, headers, timeout: 30000,
    }, r => {
        res.writeHead(r.statusCode, clean(r.headers));
        r.on("error", () => res.destroy());
        r.pipe(res);
    });
    up.on("timeout", () => up.destroy(new Error("timeout")));
    up.on("error", e => {
        console.error(`${req.method} ${req.url}: ${e.message}`);
        if (res.headersSent) return res.destroy();
        if (res.destroyed) return;
        if (tries > 0 && AGAIN.includes(e.code) && (req.method === "GET" || req.method === "HEAD"))
            return void setTimeout(() => res.destroyed || pass(req, res, base, headers, failText, tries - 1), 250);
        res.writeHead(502, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }).end(failText);
    });
    res.on("close", () => up.destroy());
    req.pipe(up);
};

const site = new URL(`http://127.0.0.1:${SITE_PORT}`);
const server = http.createServer((req, res) => {
    if (isKundli(req.url)) {
        // the cookies of astroshrine.in are not that website's business
        const { cookie, host, ...headers } = clean(req.headers);
        pass(req, res, KUNDLI, { ...headers, host: KUNDLI.host },
            '<!doctype html><meta name="viewport" content="width=device-width"><p>The kundli page is not opening right now. Please try again in a minute. <a href="/">AstroShrine</a></p>');
    } else {
        if (blogPages && isBlog(req.url)) req.url = req.url.replace(/^\/blog\/?/, "/blog/page/1");
        pass(req, res, site, clean(req.headers), "Please try again in a minute.");
    }
});

const serve = createRequire(import.meta.url).resolve("serve/build/main.js");
const child = spawn(process.execPath, [serve, ".", "-l", `tcp://127.0.0.1:${SITE_PORT}`, "--no-clipboard", "--no-port-switching", "--no-request-logging"], { stdio: "inherit" });
child.on("exit", code => { console.error(`serve stopped (${code})`); process.exit(1); });   // Railway starts both again
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { child.removeAllListeners("exit"); child.kill(); process.exit(0); });

// open the door only once the static site answers
const wait = () => http.get(site, r => { r.resume(); server.listen(PORT, () => console.log(`astroshrine.in on port ${PORT}, /kundli from ${KUNDLI.origin}`)); })
    .on("error", () => setTimeout(wait, 200));
wait();
