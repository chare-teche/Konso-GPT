import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import { light, dark, Theme } from './theme';

export type Contribution = { id: string; kind: string; english: string; xonso: string; amharic: string; dialect: string; note: string; at: string };
export type ReviewRec = { id: string; decision: string; english: string; xonso: string; amharic: string; comment: string; at: string; synced: boolean };
export type Rec = { id: string; uri: string; word: string; dialect: string; speaker: string; at: string; serverId?: number };
type State = {
  themeV: number; theme: 'light' | 'dark' | 'system'; dialect: string; apiUrl: string; scale: number; answered: number; correct: number; best: number; queue: Contribution[]; token: string; email: string; role: string; reviews: ReviewRec[]; recordings: Rec[]; lessonDone: Record<string, number> };
const DEFAULT: State = { themeV: 2, theme: 'dark', dialect: 'Karatte', apiUrl: '', scale: 1, answered: 0, correct: 0, best: 0, queue: [], token: '', email: '', role: '', reviews: [], recordings: [], lessonDone: {} };
const KEY = 'konso-gpt/state/v1';
type Ctx = { s: State; set: (p: Partial<State>) => void; t: Theme; reset: () => void; ready: boolean };
const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);

export function Provider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);
  const sys = useColorScheme();
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) { const p = JSON.parse(v); setS({ ...DEFAULT, ...p, ...(p.themeV === 2 ? {} : { theme: 'dark', themeV: 2 }) }); } }).catch(() => {}).finally(() => setReady(true));
  }, []);
  const set = useCallback((p: Partial<State>) => setS((o) => { const n = { ...o, ...p }; AsyncStorage.setItem(KEY, JSON.stringify(n)).catch(() => {}); return n; }), []);
  const reset = useCallback(() => { setS(DEFAULT); AsyncStorage.removeItem(KEY).catch(() => {}); }, []);
  const t = (s.theme === 'system' ? sys : s.theme) === 'dark' ? dark : light;
  return <C.Provider value={{ s, set, t, reset, ready }}>{children}</C.Provider>;
}
