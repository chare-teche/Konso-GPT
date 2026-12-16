import { ENTRIES, Entry } from './dictionary';
export type Lesson = { id: string; title: string; icon: string; words: string[] };
// Only English prompts live here. Every Xonso and Amharic form is looked up in the dictionary.
export const LESSONS: Lesson[] = [
  { id: 'numbers', title: 'Numbers', icon: 'calculator-outline', words: 'zero one two three four five six seven eight nine ten twenty hundred thousand'.split(' ') },
  { id: 'family', title: 'Family', icon: 'people-outline', words: 'mother father brother sister son daughter child grandmother grandfather husband wife uncle aunt cousin parent baby'.split(' ') },
  { id: 'greetings', title: 'Greetings and politeness', icon: 'hand-left-outline', words: 'hello greeting welcome goodbye please sorry yes no morning night peace'.split(' ') },
  { id: 'body', title: 'Body', icon: 'body-outline', words: 'head eye ear nose mouth hand foot leg arm hair neck back stomach heart'.split(' ') },
  { id: 'animals', title: 'Animals', icon: 'paw-outline', words: 'cow dog cat goat sheep chicken bird fish lion hyena monkey donkey horse snake bee'.split(' ') },
  { id: 'colors', title: 'Colours', icon: 'color-palette-outline', words: 'red black white green yellow blue'.split(' ') },
  { id: 'food', title: 'Food and drink', icon: 'restaurant-outline', words: 'water milk bread meat egg salt corn bean coffee tea'.split(' ') },
];
export function lessonEntries(l: Lesson): Entry[] {
  const out: Entry[] = [];
  for (const w of l.words) { const e = ENTRIES.find((x) => x.e.toLowerCase() === w && !/[()]/.test(x.x)); if (e) out.push(e); }
  return out;
}
