// Konso-GPT premium visual system: midnight navy, electric blue, brushed silver and heritage gold.
export const dark = {
  isDark: true as boolean,
  bg: '#040812', card: '#0A1425', card2: '#101F35', line: '#233B5A', ink: '#F5F7FC', mute: '#A9B8CC',
  accent: '#167BFF', onAccent: '#FFFFFF', accentSoft: '#102D50',
  gold: '#F5C84C', blue: '#39A5FF', blueSoft: '#102D50',
  okBg: '#12342B', ok: '#7FE0B0', waBg: '#3B3015', wa: '#F5D77B', aiBg: '#3B1F25', ai: '#F6AFA0',
  hero: '#071B36',
  feature: { dict: ['#102D50', '#F5F7FC'], learn: ['#123F76', '#FFFFFF'], chat: ['#102F55', '#FFFFFF'], tr: ['#152C48', '#FFFFFF'] } as Record<string, string[]>,
  tint: { chat: ['#101F35', '#69AEFF'], tr: ['#101F35', '#C9D4E2'], dict: ['#101F35', '#C9D4E2'], learn: ['#101F35', '#69AEFF'], com: ['#101F35', '#C9D4E2'] } as Record<string, string[]>,
};
export const light: typeof dark = {
  isDark: false,
  bg: '#F2F5FA', card: '#FFFFFF', card2: '#E9EFF7', line: '#CFD9E6', ink: '#101A29', mute: '#53657B',
  accent: '#155FC2', onAccent: '#FFFFFF', accentSoft: '#DCEBFF',
  gold: '#946B00', blue: '#155FC2', blueSoft: '#DCEBFF',
  okBg: '#E3F1EA', ok: '#1F5A41', waBg: '#F4EEDB', wa: '#6C581D', aiBg: '#F9DDD3', ai: '#8A2B10',
  hero: '#DCE8F6',
  feature: { dict: ['#DCE5F0', '#15263D'], learn: ['#155FC2', '#FFFFFF'], chat: ['#244D7A', '#FFFFFF'], tr: ['#DCE5F0', '#15263D'] },
  tint: { chat: ['#E8EEF5', '#155FC2'], tr: ['#E8EEF5', '#53657B'], dict: ['#E8EEF5', '#53657B'], learn: ['#E8EEF5', '#155FC2'], com: ['#E8EEF5', '#53657B'] },
};
export type Theme = typeof dark;
