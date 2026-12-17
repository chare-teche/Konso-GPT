// Konso-GPT design tokens: premium navy, warm orange and gold. Dark is the default.
export const dark = {
  isDark: true as boolean,
  bg: '#070D1F', card: '#0F1A33', card2: '#16233F', line: '#22335A', ink: '#F5F1E8', mute: '#A8B3CC',
  accent: '#FF8A1F', onAccent: '#1A0F00', accentSoft: '#3A2410',
  gold: '#F6C453', blue: '#4C8DFF', blueSoft: '#13264F',
  okBg: '#12342B', ok: '#7FE0B0', waBg: '#3A3012', wa: '#F6D37A', aiBg: '#3B1F25', ai: '#F6AFA0',
  hero: '#0B1530',
  feature: { dict: ['#E8700A', '#1A0F00'], learn: ['#1D4ED8', '#FFFFFF'], chat: ['#6D28D9', '#FFFFFF'], tr: ['#047857', '#FFFFFF'] } as Record<string, string[]>,
  tint: { chat: ['#17233F', '#FF8A1F'], tr: ['#17233F', '#FF8A1F'], dict: ['#17233F', '#FF8A1F'], learn: ['#17233F', '#FF8A1F'], com: ['#17233F', '#FF8A1F'] } as Record<string, string[]>,
};
export const light: typeof dark = {
  isDark: false,
  bg: '#FFF8F0', card: '#FFFFFF', card2: '#FBEFE2', line: '#EBD9C4', ink: '#231A12', mute: '#6B5A48',
  accent: '#B8510D', onAccent: '#FFFFFF', accentSoft: '#FBE3CC',
  gold: '#8A5A00', blue: '#1D4ED8', blueSoft: '#E3ECFF',
  okBg: '#E3F1EA', ok: '#1F5A41', waBg: '#FBEBC8', wa: '#7A4E00', aiBg: '#F9DDD3', ai: '#8A2B10',
  hero: '#B8510D',
  feature: { dict: ['#E8700A', '#1A0F00'], learn: ['#1D4ED8', '#FFFFFF'], chat: ['#6D28D9', '#FFFFFF'], tr: ['#047857', '#FFFFFF'] },
  tint: { chat: ['#FBEFE2', '#B8510D'], tr: ['#FBEFE2', '#B8510D'], dict: ['#FBEFE2', '#B8510D'], learn: ['#FBEFE2', '#B8510D'], com: ['#FBEFE2', '#B8510D'] },
};
export type Theme = typeof dark;
