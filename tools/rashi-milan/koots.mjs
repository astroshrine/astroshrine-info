// Ashtakoot (guna milan) from the two Moons: the same tables and rules as the AstroShrine and AstroShrine Kundli apps
// (src/engine/kundliMatch.ts there), cut down to what the pages need. Change both together.
export const SIGN_LORD = ["Ma", "Ve", "Me", "Mo", "Su", "Me", "Ve", "Ma", "Ju", "Sa", "Sa", "Ju"];
// [friends, enemies]; everyone else is neutral
const FRIENDS = { Su: [["Mo", "Ma", "Ju"], ["Ve", "Sa"]], Mo: [["Su", "Me"], []], Ma: [["Su", "Mo", "Ju"], ["Me"]], Me: [["Su", "Ve"], ["Mo"]], Ju: [["Su", "Mo", "Ma"], ["Me", "Ve"]], Ve: [["Me", "Sa"], ["Su", "Mo"]], Sa: [["Me", "Ve"], ["Su", "Mo", "Ma"]] };
export const rel = (a, b) => a === b || FRIENDS[a][0].includes(b) ? "F" : FRIENDS[a][1].includes(b) ? "E" : "N";
export const mutualFriends = (a, b) => a === b || (rel(a, b) === "F" && rel(b, a) === "F");
export const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
export const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
const YM = [[4,2,2,3,2,2,2,1,0,1,3,3,2,1],[2,4,3,3,2,2,2,2,3,1,2,3,2,0],[2,3,4,2,1,2,1,3,3,1,2,0,3,1],[3,3,2,4,2,1,1,1,1,2,2,2,0,2],[2,2,1,2,4,2,1,2,2,1,0,2,1,1],[2,2,2,1,2,4,0,2,2,1,3,3,2,1],[2,2,1,1,1,0,4,2,2,2,2,2,1,2],[1,2,3,1,2,2,2,4,3,0,3,2,2,1],[0,3,3,1,2,2,2,3,4,1,2,2,2,1],[1,1,1,2,1,1,2,0,1,4,1,1,2,1],[3,2,2,2,0,3,2,3,2,1,4,2,2,1],[3,3,0,2,2,3,2,2,2,1,2,4,3,2],[2,2,3,0,1,2,1,2,2,2,2,3,4,2],[1,0,1,2,1,1,2,1,1,1,1,2,2,4]];
export const VARNA = [1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0];
export const vashyaOf = p => { const r = Math.floor(p / 9), first = p % 9 < 4.5; return ["C", "C", "M", "J", "V", "M", "M", "K", first ? "M" : "C", first ? "C" : "J", "M", "J"][r]; };
// rows are the boy's vashya, columns the girl's
const VASHYA_T = { C: { C: 2, M: 1, J: 1, V: 0.5, K: 1 }, M: { C: 1, M: 2, J: 0.5, V: 0, K: 1 }, J: { C: 1, M: 0.5, J: 2, V: 1, K: 1 }, V: { C: 0.5, M: 0, J: 1, V: 2, K: 0 }, K: { C: 1, M: 1, J: 1, V: 0, K: 2 } };
const GANA_T = [[6, 6, 1], [5, 6, 0], [1, 0, 6]]; // [boy][girl]
const MAITRI_T = { FF: 5, FN: 4, NF: 4, NN: 3, FE: 1, EF: 1, NE: 0.5, EN: 0.5, EE: 0 };

/** Scores for two padas (0..107, counted from Ashwini 1); a Moon is taken at the middle of its pada. */
export function koots(boy, girl) {
    const b = boy + 0.5, g = girl + 0.5;
    const vr = Math.floor(b / 9), kr = Math.floor(g / 9), vn = Math.floor(b / 4), kn = Math.floor(g / 4), vl = SIGN_LORD[vr], kl = SIGN_LORD[kr];
    const ok = (a, c) => ![3, 5, 7].includes((((c - a + 27) % 27) % 9) + 1);
    const pair = [((vr - kr + 12) % 12) + 1, ((kr - vr + 12) % 12) + 1].sort((x, y) => x - y).join("/");
    const s = {
        varna: VARNA[vr] <= VARNA[kr] ? 1 : 0,
        vashya: VASHYA_T[vashyaOf(b)][vashyaOf(g)],
        tara: 1.5 * ok(kn, vn) + 1.5 * ok(vn, kn),
        yoni: YM[YONI[kn]][YONI[vn]],
        maitri: kl === vl ? 5 : MAITRI_T[rel(kl, vl) + rel(vl, kl)],
        gana: GANA_T[GANA[vn]][GANA[kn]],
        bhakoot: ["2/12", "6/8", "5/9"].includes(pair) ? 0 : 7,
        nadi: NADI[kn] === NADI[vn] ? 0 : 8,
    };
    return { ...s, total: Object.values(s).reduce((a, c) => a + c, 0), pair, vn, kn };
}
