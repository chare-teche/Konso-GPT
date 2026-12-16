// Konso-GPT design system tokens. Dark is the default; every screen reads colours only from here.
export const dark = {
  isDark: true as boolean,
  bg: '#14110E', card: '#1E1A16', card2: '#29231D', line: '#3A3229', ink: '#F6EFE6', mute: '#B9AC9A',
  accent: '#F28A3C', onAccent: '#1A1208', accentSoft: '#3A2616',
  okBg: '#17352A', ok: '#8FD6B0', waBg: '#3D3015', wa: '#F2CF84', aiBg: '#40201A', ai: '#F4B3A0',
  hero: '#2B1A0E',
  tint: { chat: ['#29231D', '#F5A25D'], tr: ['#29231D', '#F5A25D'], dict: ['#29231D', '#F5A25D'], learn: ['#29231D', '#F5A25D'], com: ['#29231D', '#F5A25D'] } as Record<string, string[]>,
};
export const light: typeof dark = {
  isDark: false,
  bg: '#FFF8F0', card: '#FFFFFF', card2: '#FBEFE2', line: '#EBD9C4', ink: '#231A12', mute: '#6B5A48',
  accent: '#B8510D', onAccent: '#FFFFFF', accentSoft: '#FBE3CC',
  okBg: '#E3F1EA', ok: '#1F5A41', waBg: '#FBEBC8', wa: '#7A4E00', aiBg: '#F9DDD3', ai: '#8A2B10',
  hero: '#B8510D',
  tint: { chat: ['#FBEFE2', '#B8510D'], tr: ['#FBEFE2', '#B8510D'], dict: ['#FBEFE2', '#B8510D'], learn: ['#FBEFE2', '#B8510D'], com: ['#FBEFE2', '#B8510D'] },
};
export type Theme = typeof dark;
export const radius = { sm: 12, md: 14, lg: 18, xl: 24 };
