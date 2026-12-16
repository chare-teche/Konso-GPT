export const light = { bg: '#FBF7F0', card: '#FFFFFF', line: '#E6DCCB', ink: '#1F1B16', mute: '#5C5246', accent: '#B4491F', onAccent: '#FFFFFF', okBg: '#E3F1EA', ok: '#1F5A41', waBg: '#FBEBC8', wa: '#7A4E00', aiBg: '#F9DDD3', ai: '#8A2B10',
  hero: '#B4491F',
  tint: { chat: ['#D9EEF0', '#0E5A63'], tr: ['#E4E0F5', '#3E348A'], dict: ['#F9DDD3', '#8A2B10'], learn: ['#E3F1EA', '#1F5A41'], com: ['#FBEBC8', '#7A4E00'] } as Record<string, string[]> };
export const dark: typeof light = { bg: '#16130F', card: '#211D17', line: '#3A332A', ink: '#F4EDE2', mute: '#BFB29F', accent: '#E07A4F', onAccent: '#1F1B16', okBg: '#1E3A2D', ok: '#9AD4B6', waBg: '#4A3912', wa: '#F2CF84', aiBg: '#4A2218', ai: '#F2B5A0',
  hero: '#7A2F12',
  tint: { chat: ['#143C40', '#9AD8DF'], tr: ['#2B2655', '#C5BEF2'], dict: ['#4A2218', '#F2B5A0'], learn: ['#1E3A2D', '#9AD4B6'], com: ['#4A3912', '#F2CF84'] } };
export type Theme = typeof light;
