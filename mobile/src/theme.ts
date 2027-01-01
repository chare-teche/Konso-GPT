// Konso-GPT visual system: obsidian, deep navy, brushed silver and electric blue.
export const dark = {
  isDark: true as boolean,
  bg: '#05070D', card: '#0C1220', card2: '#111B2D', line: '#26364D', ink: '#F3F6FA', mute: '#A5B3C5',
  accent: '#398BFF', onAccent: '#FFFFFF', accentSoft: '#142B4C',
  // Kept as a compatibility token for existing screens; this is now brushed silver, not gold.
  gold: '#C9D4E2', blue: '#4C9BFF', blueSoft: '#102747',
  okBg: '#12342B', ok: '#7FE0B0', waBg: '#34301E', wa: '#E5D49C', aiBg: '#3B1F25', ai: '#F6AFA0',
  hero: '#0A1830',
  feature: { dict: ['#25374D', '#F3F6FA'], learn: ['#174B87', '#FFFFFF'], chat: ['#153A60', '#FFFFFF'], tr: ['#24334A', '#FFFFFF'] } as Record<string, string[]>,
  tint: { chat: ['#111B2D', '#69AEFF'], tr: ['#111B2D', '#C9D4E2'], dict: ['#111B2D', '#C9D4E2'], learn: ['#111B2D', '#69AEFF'], com: ['#111B2D', '#C9D4E2'] } as Record<string, string[]>,
};
export const light: typeof dark = {
  isDark: false,
  bg: '#F2F5F9', card: '#FFFFFF', card2: '#E8EEF5', line: '#CAD5E2', ink: '#101A29', mute: '#53657B',
  accent: '#155FC2', onAccent: '#FFFFFF', accentSoft: '#DCEBFF',
  gold: '#53657B', blue: '#155FC2', blueSoft: '#DCEBFF',
  okBg: '#E3F1EA', ok: '#1F5A41', waBg: '#F4EEDB', wa: '#6C581D', aiBg: '#F9DDD3', ai: '#8A2B10',
  hero: '#DCE8F6',
  feature: { dict: ['#DCE5F0', '#15263D'], learn: ['#155FC2', '#FFFFFF'], chat: ['#244D7A', '#FFFFFF'], tr: ['#DCE5F0', '#15263D'] },
  tint: { chat: ['#E8EEF5', '#155FC2'], tr: ['#E8EEF5', '#53657B'], dict: ['#E8EEF5', '#53657B'], learn: ['#E8EEF5', '#155FC2'], com: ['#E8EEF5', '#53657B'] },
};
export type Theme = typeof dark;
