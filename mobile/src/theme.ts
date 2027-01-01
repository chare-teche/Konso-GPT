// Konso-GPT premium identity: obsidian navy, brushed silver and electric blue.
export const dark = {
  isDark: true as boolean,
  bg: '#070A12', card: '#101827', card2: '#151F30', line: '#27364D', ink: '#F2F6FC', mute: '#98A8BF',
  accent: '#75B7FF', onAccent: '#07111F', accentSoft: '#172B46',
  gold: '#B8C7D9', blue: '#69AFFF', blueSoft: '#142A45',
  okBg: '#12342B', ok: '#7FE0B0', waBg: '#3A3012', wa: '#F6D37A', aiBg: '#3B1F25', ai: '#F6AFA0',
  hero: '#0B1423',
  feature: { dict: ['#397DC4', '#FFFFFF'], learn: ['#294F7D', '#FFFFFF'], chat: ['#356B9E', '#FFFFFF'], tr: ['#247D78', '#FFFFFF'] } as Record<string, string[]>,
  tint: { chat: ['#14243A', '#85BCFF'], tr: ['#14243A', '#85BCFF'], dict: ['#14243A', '#85BCFF'], learn: ['#14243A', '#85BCFF'], com: ['#14243A', '#85BCFF'] } as Record<string, string[]>,
};
export const light: typeof dark = {
  isDark: false,
  bg: '#F3F6FA', card: '#FFFFFF', card2: '#EAF0F7', line: '#D3DDE9', ink: '#142033', mute: '#607188',
  accent: '#246DB5', onAccent: '#FFFFFF', accentSoft: '#DCEBFA',
  gold: '#536B85', blue: '#246DB5', blueSoft: '#E1EDF9',
  okBg: '#E3F1EA', ok: '#1F5A41', waBg: '#FBEBC8', wa: '#7A4E00', aiBg: '#F9DDD3', ai: '#8A2B10',
  hero: '#DCE9F6',
  feature: { dict: ['#397DC4', '#FFFFFF'], learn: ['#294F7D', '#FFFFFF'], chat: ['#356B9E', '#FFFFFF'], tr: ['#247D78', '#FFFFFF'] },
  tint: { chat: ['#E5EEF8', '#246DB5'], tr: ['#E5EEF8', '#246DB5'], dict: ['#E5EEF8', '#246DB5'], learn: ['#E5EEF8', '#246DB5'], com: ['#E5EEF8', '#246DB5'] },
};
export type Theme = typeof dark;
