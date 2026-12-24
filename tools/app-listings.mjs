// What each app's own Google Play listing (India) says. Used by the "compare apps" pages in tools/service-pages/.
// To refresh: open every listing, update the rows, then CHECKED and MODIFIED together, and run `npm run services`.
export const CHECKED = "23 December 2026";
export const MODIFIED = "2026-12-24";
export const PUBLISHED = "2026-12-23";
/** key: [name, Play id, installs, rating, number of ratings, shows ads] */
export const APPS = {
    astrotalk: ["Astrotalk", "com.astrotalk", "10 crore+", "4.6", "17.8 lakh", false],
    astrosage: ["AstroSage Kundli", "com.ojassoft.astrosage", "5 crore+", "4.3", "11.5 lakh", true],
    astroyogi: ["Astroyogi", "com.netway.phone.advice", "1 crore+", "4.8", "1.77 lakh", false],
    instaastro: ["InstaAstro", "com.instaastro.onlineastrology", "1 crore+", "4.7", "1.17 lakh", false],
    hinducalendar: ["Hindu Calendar: Panchang", "com.alokmandavgane.hinducalendar", "1 crore+", "4.3", "1.17 lakh", true],
    iwebn: ["Hindu Panchang Kundli Rashifal", "com.whindipanchangcalendar.iwebnapp", "1 crore+", "4.1", "20,506", true],
    astrolokal: ["AstroLokal", "com.astrolokal.astrology", "50 lakh+", "4.7", "22,163", false],
    clickastro: ["Kundli in Hindi (Clickastro)", "com.clickastro.horoscope.hindi", "50 lakh+", "4.3", "22,856", false],
    drik: ["Drik Panchang", "com.drikp.core", "10 lakh+", "4.6", "2.18 lakh", true],
    vedicrishi: ["Kundli (Vedic Rishi)", "com.vedicrishiastro.kundli", "10 lakh+", "4.2", "29,274", false],
    sanatan: ["Hindi Panchang (Sanatan)", "sanatan.hindi.panchang", "10 lakh+", "4.5", "25,266", true],
    astrochat: ["AstroChat", "com.peoplegroup.astrouser", "10 lakh+", "4.7", "10,821", false],
    regional: ["Kundli Milan (Regional Calendars)", "com.regional.marriage.date.star.matching.hindi", "10 lakh+", "4.3", "6,112", true],
    nithra: ["Kundli Milan (Nithra)", "nithra.horoscope.marriage.vivah.matching", "10 lakh+", "4.2", "4,363", true],
    astroshrine: ["AstroShrine (ours)", "com.astroshrine", "10,000+", "4.1", "55", false],
    kundaliPanchang: ["Kundali And Panchang (ours)", "com.astroshrine.kundli", "100+", "", "", false],
};
export const play = id => `https://play.google.com/store/apps/details?id=${id}`;
const link = key => { const [name, id] = APPS[key]; return `<a href="${play(id)}" target="_blank" rel="noopener${id.startsWith("com.astroshrine") ? "" : " nofollow"}">${name}</a>`; };
/** rows: [[key, cell, cell...]]; the app, its installs, rating and ads come from APPS, the other cells from the page. */
export const compareTable = (label, heads, rows) => `<div class="gc-table-wrap" tabindex="0" role="region" aria-label="${label}">
        <table class="gc-table">
            <thead><tr>${["App", "Installs", "Play rating", ...heads, "Ads"].map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead>
            <tbody>
                ${rows.map(([key, ...cells]) => { const [, , installs, rating, count, ads] = APPS[key]; return `<tr><td>${link(key)}</td><td>${installs}</td><td>${rating ? `${rating} (${count} ratings)` : "No ratings yet"}</td>${cells.map(c => `<td>${c}</td>`).join("")}<td>${ads ? "Yes" : "No"}</td></tr>`; }).join("\n                ")}
            </tbody>
        </table>
    </div>`;
export const checkedNote = `<small>Google Play listings (India) checked on ${CHECKED}. Ratings, installs and offers change, so check the listing before you install. "Ads" is what Google Play shows for the app.</small>`;
export const article = (SITE, path, headline) => ({ "@type": "Article", headline, datePublished: PUBLISHED, dateModified: MODIFIED, mainEntityOfPage: `${SITE}${path}`, author: { "@type": "Organization", name: "AstroShrine", url: `${SITE}/` }, publisher: { "@type": "Organization", name: "AstroShrine", url: `${SITE}/` } });
