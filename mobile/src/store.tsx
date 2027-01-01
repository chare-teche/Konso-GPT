import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import { light, dark, Theme } from './theme';
import { dayKey } from './progress';

export type Contribution = { id: string; kind: string; english: string; xonso: string; amharic: string; dialect: string; note: string; at: string };
export type ReviewRec = { id: string; decision: string; english: string; xonso: string; amharic: string; comment: string; at: string; synced: boolean };
export type Rec = { id: string; uri: string; word: string; dialect: string; speaker: string; at: string; serverId?: number };
export type ChatMsg = { me: boolean; text: string; found?: boolean; pages?: number[]; explanation?: string; note?: string; imageUrl?: string; fb?: 'up' | 'down' };
export type THist = { q: string; from: string; to: string };
export type State = {
  themeV: number; theme: 'light' | 'dark' | 'system'; dialect: string; apiUrl: string; scale: number;
  answered: number; correct: number; best: number; queue: Contribution[]; token: string; email: string; role: string;
  reviews: ReviewRec[]; recordings: Rec[]; lessonDone: Record<string, number>;
  onboarded: boolean; name: string; favorites: string[]; activeDays: string[]; lastLesson: string; chat: ChatMsg[]; tHistory: THist[];
};
const DEFAULT: State = { themeV: 2, theme: 'dark', dialect: 'Karatte', apiUrl: '', scale: 1, answered: 0, correct: 0, best: 0, queue: [], token: '', email: '', role: '', reviews: [], recordings: [], lessonDone: {},
  onboarded: false, name: '', favorites: [], activeDays: [], lastLesson: '', chat: [], tHistory: [] };
const KEY = 'konso-gpt/state/v1';
type Ctx = { s: State; set: (p: Partial<State>) => void; update: (fn: (o: State) => Partial<State>) => void; touch: () => void; toggleFav: (id: string) => void; t: Theme; reset: () => void; ready: boolean };
const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);

export function Provider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);
  const sys = useColorScheme();
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => {
      if (v) {
        const p = JSON.parse(v);
        // existing installs keep all data; users who already used the app skip onboarding
        setS({ ...DEFAULT, ...p, ...(p.themeV === 2 ? {} : { theme: 'dark', themeV: 2 }), ...(p.onboarded === undefined ? { onboarded: true } : {}) });
      }
    }).catch(() => {}).finally(() => setReady(true));
  }, []);
  const save = (n: State) => { AsyncStorage.setItem(KEY, JSON.stringify(n)).catch(() => {}); return n; };
  const update = useCallback((fn: (o: State) => Partial<State>) => setS((o) => save({ ...o, ...fn(o) })), []);
  const set = useCallback((p: Partial<State>) => update(() => p), [update]);
  const touch = useCallback(() => setS((o) => { const d = dayKey(); return o.activeDays.includes(d) ? o : save({ ...o, activeDays: [...o.activeDays, d].slice(-400) }); }), []);
  const toggleFav = useCallback((id: string) => update((o) => ({ favorites: o.favorites.includes(id) ? o.favorites.filter((x) => x !== id) : [...o.favorites, id] })), [update]);
  const reset = useCallback(() => { setS({ ...DEFAULT, onboarded: true }); AsyncStorage.removeItem(KEY).catch(() => {}); }, []);
  const t = (s.theme === 'system' ? sys : s.theme) === 'dark' ? dark : light;
  return <C.Provider value={{ s, set, update, touch, toggleFav, t, reset, ready }}>{children}</C.Provider>;
}
