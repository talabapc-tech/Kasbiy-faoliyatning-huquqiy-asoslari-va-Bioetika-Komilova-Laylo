/* Alifbo va yordamchi funksiyalar. Kontent «yangi» alifboda (ş, ç, ö, ğ) saqlanadi. */

export function toOldUz(s: string): string {
  if (!s) return s;
  return s.replace(/[şçöğŞÇÖĞ]/g, (ch, idx: number, str: string) => {
    if (ch === "ş") return "sh";
    if (ch === "ç") return "ch";
    if (ch === "ö") return "oʻ";
    if (ch === "ğ") return "gʻ";
    if (ch === "Ö") return "Oʻ";
    if (ch === "Ğ") return "Gʻ";
    const prev = idx > 0 ? str.charAt(idx - 1) : "";
    const next = idx + 1 < str.length ? str.charAt(idx + 1) : "";
    const up = (c: string) => /[A-ZÖĞŞÇ]/.test(c);
    const lo = (c: string) => /[a-zöğşç]/.test(c);
    const caps = up(next) || (up(prev) && !lo(next));
    if (ch === "Ş") return caps ? "SH" : "Sh";
    if (ch === "Ç") return caps ? "CH" : "Ch";
    return ch;
  });
}

const UZ = "abcdefghijklmnopqrstuvwxyzöğşç";
export const uzBare = (s: string) => String(s).replace(/^[^A-Za-zÖĞŞÇöğşç0-9]+/, "");
export function uzKey(s: string): string {
  let k = "";
  const t = uzBare(s).toLowerCase();
  for (let i = 0; i < t.length; i++) {
    const p = UZ.indexOf(t[i]);
    k += p >= 0 ? String.fromCharCode(66 + p) : /[\s-]/.test(t[i]) ? "A" : "";
  }
  return k;
}
export function uzCmp(a: { t: string }, b: { t: string }): number {
  const x = uzKey(a.t), y = uzKey(b.t);
  return x < y ? -1 : x > y ? 1 : 0;
}
/** Qidiruvda eski yozuv ham qabul qilinadi */
export const uzNorm = (q: string) =>
  q.toLowerCase().replace(/o['‘ʻ’`]/g, "ö").replace(/g['‘ʻ’`]/g, "ğ").replace(/sh/g, "ş").replace(/ch/g, "ç");

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
export const uniq = <T,>(a: T[]): T[] => Array.from(new Set(a));

export function grade(p: number): [string, string] {
  return p >= 86 ? ["Aʼlo!", "green"] : p >= 71 ? ["Yaxşi", "blue"] : p >= 56 ? ["Qoniqarli", "orange"] : ["Mavzuni yana takrorlang", "red"];
}
