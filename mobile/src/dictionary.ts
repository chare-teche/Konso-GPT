import raw from '../assets/dictionary.json';
export type Entry = { i: string; e: string; p: string; x: string; a: string; g: number; t: string };
export type Lang = 'en' | 'xon' | 'am';
export const ENTRIES = raw as Entry[];
export const BY_ID = new Map(ENTRIES.map((e) => [e.i, e] as [string, Entry]));
export const findEntry = (english: string) => ENTRIES.find((e) => e.e.toLowerCase() === english && !/[()]/.test(e.x));
export const LANG_NAME: Record<Lang, string> = { en: 'English', xon: 'Afaa Xonso', am: 'አማርኛ' };
const FIELD: Record<Lang, 'e' | 'x' | 'a'> = { en: 'e', xon: 'x', am: 'a' };
export const SOURCE = 'English – Afaa Xonso – Amharic School Dictionary (2022)';
// Every record here comes from automatic extraction and has not been human-reviewed yet.
export const STATUS_LABEL = 'Dictionary entry · extraction not yet reviewed';

export const norm = (s: string) => s.normalize('NFC').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
const variants = (f: string) => norm(f).split(/[,;፥፤]/).map((v) => v.trim()).filter(Boolean);
function score(field: string, q: string) {
  let best = 0;
  for (const v of variants(field)) {
    if (v === q) return 100;
    if (v.startsWith(q)) best = Math.max(best, 70);
    else if (v.split(' ').includes(q)) best = Math.max(best, 60);
    else if (v.includes(q)) best = Math.max(best, 30);
  }
  return best;
}
export function search(q: string, lang: Lang | 'any' = 'any', limit = 30): Entry[] {
  const qn = norm(q);
  if (!qn) return [];
  const fields = lang === 'any' ? (['e', 'x', 'a'] as const) : ([FIELD[lang]] as const);
  const hits: { s: number; e: Entry }[] = [];
  for (const e of ENTRIES) {
    const s = Math.max(...fields.map((f) => score(e[f], qn)));
    if (s > 0) hits.push({ s, e });
  }
  hits.sort((a, b) => b.s - a.s || a.e.e.length - b.e.e.length || a.e.e.localeCompare(b.e.e));
  return hits.slice(0, limit).map((h) => h.e);
}
export type Reply = { text: string; found: boolean; sources: Entry[]; explanation?: string };
// Retrieval-first reply: built only from dictionary records, never invented.
export function reply(message: string): Reply {
  const hits = search(message.replace(/^[\s"'“”]+|[\s?.!"'“”]+$/g, ''), 'any', 3);
  if (!hits.length)
    return { found: false, sources: [], text: 'I could not find an entry for this in the dictionary, so I will not guess. A native speaker needs to confirm it.' };
  return { found: true, sources: hits, text: hits.map((h) => `${h.e} (${h.p || '?'}) = ${h.x}  ·  ${h.a}`).join('\n') };
}
