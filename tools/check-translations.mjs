// Finds blog translation files (blog/i18n/<page>.<code>.json) whose text is not in the file's language: the post's
// own text saved unchanged, or text of a third language (a Hindi title on the Tamil page).
//
//   npm run check:translations                    every file in this folder
//   npm run check:translations -- <base> <head>   only what <head> adds or changes since it left <base> (git commits)
//
// It fails (exit 1) when 10% or more of a file's texts are wrong, or a file is not valid JSON. Files with fewer are
// only counted: names, brand lines and very short texts can look wrong and be right. It reads files, and never runs
// or changes anything. .github/workflows/check-translations.yml runs it on every pull request that touches them.
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readdirSync, readFileSync } from "node:fs";

const LIMIT = 0.1;
const NAMES = { hi: "Hindi", bn: "Bengali", mr: "Marathi", gu: "Gujarati", pa: "Punjabi", or: "Odia", as: "Assamese", ta: "Tamil", te: "Telugu", kn: "Kannada", ml: "Malayalam" };
const DEVANAGARI = /[\u0900-\u0963\u0966-\u097f]/g, BENGALI = /[\u0980-\u09ff]/g;
const SCRIPT = {
    hi: DEVANAGARI, mr: DEVANAGARI, bn: BENGALI, as: BENGALI, pa: /[\u0a00-\u0a7f]/g, gu: /[\u0a80-\u0aff]/g,
    or: /[\u0b00-\u0b7f]/g, ta: /[\u0b80-\u0bff]/g, te: /[\u0c00-\u0c7f]/g, kn: /[\u0c80-\u0cff]/g, ml: /[\u0d00-\u0d7f]/g,
};
// Arabic (Urdu, Sindhi) and every Indian script; not the danda, which they share.
const ANY = /[\u0600-\u06ff\u0750-\u077f\u0900-\u0963\u0966-\u0d7f]/g;
// The footer lines, the same in every language.
const FOOTER = /AstroShrine Private Limited|Divine Guidance/;
const FILE = /^blog\/i18n\/(.+)\.([a-z]{2})\.json$/;

const count = (text, re) => (text.match(re) || []).length;
const plain = html => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/** Is this translation in the wrong language? `source` is the language the post is written in. */
function isWrong(key, value, lang, source) {
    const text = plain(value), letters = count(text, ANY);
    if (letters >= 3 && count(text, SCRIPT[lang]) / letters < 0.6) return true;
    if (value !== key) return false;
    // Saved unchanged. A long English text was not translated; nor was one in the post's own language, which is how
    // Hindi in a Marathi file (same script) is seen; short lines can be the same in both. A link to another post may already have a title in this language.
    if (letters < 3) return !FOOTER.test(text) && text.split(" ").length >= 6 && count(text, /[A-Za-z]/g) >= 30;
    return Boolean(source) && source !== lang && letters >= 30 && !/^<a href="\/blog\//.test(key);
}

const git = (args, input) => execFileSync("git", args, { input, maxBuffer: 2 ** 31 - 1 });

/** Contents of many files of one commit at once: path -> text, without the ones it does not have. */
function readAt(commit, paths) {
    const found = new Map();
    if (!paths.length) return found;
    const out = git(["cat-file", "--batch"], paths.map(p => `${commit}:${p}`).join("\n") + "\n");
    let at = 0;
    for (const path of paths) {
        const end = out.indexOf(10, at), head = out.subarray(at, end).toString();
        at = end + 1;
        if (head.endsWith(" missing")) continue;
        const size = Number(head.split(" ").pop());
        found.set(path, out.subarray(at, at + size).toString("utf8"));
        at += size + 1;
    }
    return found;
}

const [base, head] = process.argv.slice(2);
if (base && !head) throw new Error("Give both commits: <base> <head>, or none to check every file here.");
let files, before = new Map(), pages;
if (base) {
    const from = git(["merge-base", base, head]).toString().trim();
    const paths = git(["-c", "core.quotepath=off", "diff", "--name-only", "--no-renames", "--diff-filter=AM", from, head, "--", "blog/i18n"]).toString().split("\n").filter(p => FILE.test(p));
    files = readAt(head, paths);
    before = readAt(from, paths.filter(p => p.startsWith("blog/i18n/index.")));
    pages = readAt(head, [...new Set(paths.map(p => `blog/${p.match(FILE)[1]}.html`))]);
} else {
    files = new Map(readdirSync("blog/i18n").map(f => `blog/i18n/${f}`).filter(p => FILE.test(p)).map(p => [p, readFileSync(p, "utf8")]));
    pages = new Map([...new Set([...files.keys()].map(p => `blog/${p.match(FILE)[1]}.html`))].filter(p => existsSync(p)).map(p => [p, readFileSync(p, "utf8")]));
}

const bad = [];
let few = 0;
for (const [path, json] of files) {
    const [, page, lang] = path.match(FILE);
    if (!SCRIPT[lang]) continue;
    // The blog list's texts come from posts in every language, so it has no language of its own.
    const source = page === "index" ? "" : ((pages.get(`blog/${page}.html`) || "").match(/<html lang="([a-z]{2,3})/) || [])[1] || "";
    if (source === lang) continue; // repeats the post as written
    let texts, old = {};
    try {
        texts = JSON.parse(json);
        if (before.has(path)) old = JSON.parse(before.get(path));
    } catch {
        bad.push({ page, lang, note: "not valid JSON" });
        continue;
    }
    // The list files are shared by all posts: only this change's own texts count.
    const entries = Object.entries(texts).filter(([k, v]) => typeof v === "string" && old[k] !== v);
    const wrong = entries.filter(([k, v]) => isWrong(k, v, lang, source));
    if (!wrong.length) continue;
    if (wrong.length / entries.length < LIMIT) few++;
    else bad.push({ page, lang, note: `${wrong.length} of ${entries.length}`, example: plain(wrong[0][1]).slice(0, 70) });
}

const byPage = new Map();
for (const b of bad) byPage.set(b.page, [...(byPage.get(b.page) || []), b]);
const rows = [...byPage].sort((a, b) => b[1].length - a[1].length);
const total = `${files.size} translation files checked: ${bad.length} have text in the wrong language, in ${rows.length} ${rows.length === 1 ? "page" : "pages"}.`;
console.log(total);
for (const [page, list] of rows) console.log(`- ${page}: ${list.map(b => `${NAMES[b.lang]} (${b.note})`).join(", ")}`);
if (few) console.log(`${few} more files have a few texts that look wrong (under ${LIMIT * 100}%); these do not fail the check.`);
if (process.env.GITHUB_STEP_SUMMARY) {
    const cell = s => s.replace(/[|<>&`\\[\]]/g, c => `&#${c.charCodeAt(0)};`);
    const table = rows.slice(0, 300).map(([page, list]) => `| ${cell(page)} | ${list.map(b => `${NAMES[b.lang]} (${b.note})`).join(", ")} | ${cell(list[0].example || "")} |`);
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, [`## ${bad.length ? "Do not merge yet" : "Translations look right"}`, "", total, "",
        ...(bad.length ? ["Translate these again, or leave the file out: the page then falls back to automatic translation.", "", "| Page | Wrong texts in | Example |", "|---|---|---|", ...table, ""] : []),
        ...(rows.length > 300 ? [`And ${rows.length - 300} more pages: see the log.`, ""] : [])].join("\n"));
}
if (bad.length) {
    if (process.env.GITHUB_ACTIONS) console.log(`::error title=Wrong-language translations::${bad.length} blog translation files have text in the wrong language. Do not merge before they are fixed; the summary lists them.`);
    process.exitCode = 1;
}
