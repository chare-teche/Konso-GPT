import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, ScrollView, TextInputProps, Modal, Pressable, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { useApp } from './store';
import { Entry, SOURCE, STATUS_LABEL } from './dictionary';
import { FadeIn, Press, go } from './anim';
import { Animated } from 'react-native';

export type IconName = keyof typeof Ionicons.glyphMap;

/* ---------- layout ---------- */
export function Screen({ title, sub, children, scroll = true, right, icon }: { title: string; sub?: string; children: React.ReactNode; scroll?: boolean; color?: string; right?: React.ReactNode; icon?: IconName }) {
  const { t } = useApp();
  const body = <View style={{ padding: 20, paddingTop: 12, paddingBottom: 28, gap: 12, flex: scroll ? undefined : 1 }}>{children}</View>;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: t.bg }}>
      <FadeIn y={-6} style={{ paddingHorizontal: 20, paddingTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {icon ? <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={24} color={t.gold} /></View> : null}
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={{ fontSize: 27, fontWeight: '800', color: t.ink, letterSpacing: -0.45 }}>{title}</Text>
          {sub ? <Text style={{ color: t.mute, marginTop: 2, fontSize: 13, letterSpacing: 0.15 }}>{sub}</Text> : null}
        </View>
        {right}
      </FadeIn>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ flexGrow: 1 }}>{body}</ScrollView> : <View style={{ flex: 1 }}>{body}</View>}
    </SafeAreaView>
  );
}
export function Card({ children, style, delay = 0, bg }: { children: React.ReactNode; style?: object; delay?: number; bg?: string }) {
  const { t } = useApp();
  return <FadeIn delay={delay}><View style={[{ backgroundColor: bg || t.card, borderColor: t.line, borderWidth: 1, borderRadius: 20, padding: 16, shadowColor: '#000000', shadowOpacity: t.isDark ? 0.22 : 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 7 }, elevation: 4 }, style]}>{children}</View></FadeIn>;
}
export function SectionLabel({ c }: { c: string }) {
  const { t } = useApp();
  return <Text accessibilityRole="header" style={{ color: t.mute, fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginTop: 4 }}>{c.toUpperCase()}</Text>;
}
export function EmptyState({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  const { t } = useApp();
  return (
    <FadeIn style={{ alignItems: 'center', paddingVertical: 32, paddingHorizontal: 24, gap: 8 }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={30} color={t.accent} /></View>
      <Text style={{ color: t.ink, fontWeight: '700', fontSize: 17, textAlign: 'center' }}>{title}</Text>
      <Text style={{ color: t.mute, textAlign: 'center' }}>{text}</Text>
    </FadeIn>
  );
}

/* ---------- buttons: one component, six states ---------- */
type Variant = 'primary' | 'secondary' | 'outline' | 'selected' | 'danger';
export function Btn({ label, onPress, ghost, variant, size = 'md', icon, loading, disabled, selected }: { label: string; onPress: () => void; ghost?: boolean; variant?: Variant; size?: 'md' | 'sm'; icon?: IconName; loading?: boolean; disabled?: boolean; selected?: boolean; color?: string }) {
  const { t } = useApp();
  const v: Variant = selected ? 'selected' : variant || (ghost ? 'outline' : 'primary');
  const off = !!disabled || !!loading; const sm = size === 'sm';
  const pal = { primary: [t.gold, '#07101E', t.gold], secondary: [t.accentSoft, t.accent, t.accentSoft], outline: ['transparent', t.ink, t.line], selected: [t.accentSoft, t.blue, t.blue], danger: ['transparent', t.ai, t.ai] }[v];
  const bg = disabled ? t.card2 : pal[0]; const fg = disabled ? t.mute : pal[1]; const bd = disabled ? t.line : pal[2];
  return (
    <Press onPress={onPress} disabled={off} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: off, busy: !!loading, selected: !!selected }}
      android_ripple={{ color: t.accentSoft }}
      style={{ minHeight: sm ? 42 : 50, borderRadius: sm ? 13 : 16, paddingHorizontal: sm ? 14 : 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: bg, borderWidth: 1, borderColor: bd, opacity: loading ? 0.85 : 1 }}>
      {loading ? <ActivityIndicator size="small" color={fg} /> : icon ? <Ionicons name={icon} size={18} color={fg} /> : selected ? <Ionicons name="checkmark" size={18} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: '600', fontSize: sm ? 14 : 15 }}>{label}</Text>
    </Press>
  );
}
export function IconBtn({ icon, label, onPress, variant = 'tonal', disabled, loading, gold }: { icon: IconName; label: string; onPress: () => void; variant?: 'filled' | 'tonal' | 'plain'; disabled?: boolean; loading?: boolean; gold?: boolean }) {
  const { t } = useApp();
  const off = !!disabled || !!loading;
  const bg = off ? t.card2 : variant === 'filled' ? t.accent : variant === 'tonal' ? t.accentSoft : 'transparent';
  const fg = off ? t.mute : variant === 'filled' ? t.onAccent : gold ? t.gold : t.accent;
  return (
    <Press onPress={onPress} disabled={off} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: off, busy: !!loading }}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      {loading ? <ActivityIndicator size="small" color={fg} /> : <Ionicons name={icon} size={22} color={fg} />}
    </Press>
  );
}
export function CopyBtn({ text, label = 'Copy', size = 'sm' }: { text: string; label?: string; size?: 'md' | 'sm' }) {
  const [ok, setOk] = useState(false);
  return <Btn size={size} variant="outline" icon={ok ? 'checkmark' : 'copy-outline'} label={ok ? 'Copied' : label}
    onPress={async () => { try { await Clipboard.setStringAsync(text); setOk(true); setTimeout(() => setOk(false), 1500); } catch { /* clipboard unavailable */ } }} />;
}

/* ---------- chips and selection ---------- */
export function Chip({ label, kind = 'plain', onPress, on, disabled, icon }: { label: string; kind?: 'ok' | 'wa' | 'ai' | 'plain'; onPress?: () => void; on?: boolean; disabled?: boolean; icon?: IconName }) {
  const { t } = useApp();
  if (kind !== 'plain' || !onPress) {
    const m = { ok: [t.okBg, t.ok], wa: [t.waBg, t.wa], ai: [t.aiBg, t.ai], plain: [t.card2, t.mute] }[kind];
    return <View style={{ backgroundColor: m[0], borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, borderWidth: kind === 'plain' ? 1 : 0, borderColor: t.line }}><Text style={{ color: m[1], fontSize: 12, fontWeight: '600' }}>{label}</Text></View>;
  }
  const bg = disabled ? t.card : on ? t.accent : t.card2; const fg = disabled ? t.mute : on ? t.onAccent : t.ink;
  return (
    <Press onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on, disabled: !!disabled }}
      style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: bg, borderWidth: 1, borderColor: on ? t.accent : t.line, opacity: disabled ? 0.55 : 1 }}>
      {on ? <Ionicons name="checkmark" size={16} color={fg} /> : icon ? <Ionicons name={icon} size={16} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Press>
  );
}
export function ChipRow({ children }: { children: React.ReactNode }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, alignItems: 'center' }}>{children}</ScrollView>;
}
/** Answer option with idle / correct / wrong / dimmed states. */
export function Choice({ label, state = 'idle', onPress }: { label: string; state?: 'idle' | 'correct' | 'wrong' | 'dim'; onPress: () => void }) {
  const { t } = useApp();
  const m = { idle: [t.card, t.line, t.ink], correct: [t.okBg, t.ok, t.ok], wrong: [t.aiBg, t.ai, t.ai], dim: [t.card, t.line, t.mute] }[state];
  return (
    <Press onPress={onPress} disabled={state !== 'idle'} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: state === 'correct' || state === 'wrong', disabled: state === 'dim' }}
      style={{ minHeight: 54, borderRadius: 16, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: m[0], borderWidth: 1.5, borderColor: m[1], opacity: state === 'dim' ? 0.6 : 1 }}>
      <Text style={{ color: m[2], fontSize: 17, fontWeight: '600', flexShrink: 1 }}>{label}</Text>
      {state === 'correct' ? <Ionicons name="checkmark-circle" size={22} color={m[2]} /> : state === 'wrong' ? <Ionicons name="close-circle" size={22} color={m[2]} /> : null}
    </Press>
  );
}

/* ---------- inputs ---------- */
export function Field(p: TextInputProps & { label?: string }) {
  const { t } = useApp();
  return (
    <View>
      {p.label ? <Text style={{ color: t.mute, fontSize: 13, marginBottom: 6 }}>{p.label}</Text> : null}
      <TextInput placeholderTextColor={t.mute} accessibilityLabel={p.label || p.placeholder} selectionColor={t.accent} {...p}
        style={[{ minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: t.line, backgroundColor: t.card2, color: t.ink, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16 }, p.style]} />
    </View>
  );
}
export function SearchField({ value, onChangeText, placeholder, onSubmit, mic }: { value: string; onChangeText: (s: string) => void; placeholder: string; onSubmit?: () => void; mic?: boolean }) {
  const { t } = useApp();
  return (
    <View style={{ minHeight: 52, borderRadius: 26, borderWidth: 1, borderColor: t.line, backgroundColor: t.card2, flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 4, gap: 8 }}>
      <Ionicons name="search" size={20} color={t.mute} />
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={t.mute} accessibilityLabel={placeholder} selectionColor={t.accent}
        autoCapitalize="none" returnKeyType="search" onSubmitEditing={onSubmit} style={{ flex: 1, color: t.ink, fontSize: 16, paddingVertical: 12 }} />
      {value ? <IconBtn icon="close-circle" label="Clear search" variant="plain" onPress={() => onChangeText('')} /> : null}
      {mic ? <IconBtn icon="mic-outline" label="Voice input (not available yet)" variant="plain" onPress={() => soon('Voice input', VOICE_WHY)} /> : null}
    </View>
  );
}

/* ---------- sheet, picker, word detail ---------- */
export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const { t } = useApp(); const ins = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close" onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }}>
        <Pressable onPress={() => {}} style={{ backgroundColor: t.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '88%', paddingBottom: ins.bottom + 16 }}>
          <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: t.line, marginTop: 10 }} />
          <Text accessibilityRole="header" style={{ color: t.ink, fontSize: 18, fontWeight: '700', padding: 20, paddingBottom: 8 }}>{title}</Text>
          <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 12 }}>{children}</ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
export function Picker<K extends string>({ label, value, options, onChange }: { label: string; value: K; options: { k: K; label: string }[]; onChange: (k: K) => void }) {
  const { t } = useApp(); const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.k === value);
  return (
    <>
      <Press outer={{ flex: 1 }} onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`${label}: ${cur?.label}. Change`}
        style={{ minHeight: 56, borderRadius: 14, backgroundColor: t.card2, borderWidth: 1, borderColor: t.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 }}>
        <View><Text style={{ color: t.mute, fontSize: 11 }}>{label}</Text><Text style={{ color: t.ink, fontWeight: '700', fontSize: 16 }}>{cur?.label}</Text></View>
        <Ionicons name="chevron-down" size={18} color={t.mute} />
      </Press>
      <Sheet visible={open} onClose={() => setOpen(false)} title={label}>
        {options.map((o) => <Choice key={o.k} label={o.label} state={o.k === value ? 'correct' : 'idle'} onPress={() => { onChange(o.k); setOpen(false); }} />)}
      </Sheet>
    </>
  );
}
export function WordDetail({ e, onClose, onCorrect }: { e: Entry | null; onClose: () => void; onCorrect?: (e: Entry) => void }) {
  const { t, s, toggleFav } = useApp();
  const fav = !!e && s.favorites.includes(e.i);
  const row = (k: string, v: string) => <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><Text style={{ color: t.mute }}>{k}</Text><Text style={{ color: t.ink, flexShrink: 1, textAlign: 'right' }}>{v}</Text></View>;
  return (
    <Sheet visible={!!e} onClose={onClose} title="Word details">
      {e ? (<>
        <View style={{ gap: 2 }}>
          <Text selectable style={{ color: t.accent, fontSize: 34 * s.scale, fontWeight: '700' }}>{e.x}</Text>
          <Text selectable style={{ color: t.ink, fontSize: 20 * s.scale }}>{e.a}</Text>
          <Text style={{ color: t.mute, fontSize: 15 }}>{e.e}{e.p ? `  ·  ${e.p}` : ''}</Text>
        </View>
        <Chip kind="wa" label={STATUS_LABEL} />
        <View style={{ backgroundColor: t.card2, borderRadius: 14, padding: 14, gap: 8 }}>
          {row('Dialect', 'Karatte')}{row('Source', SOURCE)}{row('Printed page', String(e.g))}{e.t ? row('Source tag', e.t) : null}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <CopyBtn size="md" label="Copy entry" text={`${e.x} — ${e.e}${e.p ? ` (${e.p})` : ''} — ${e.a}\n${SOURCE}, p. ${e.g}`} />
          {e ? <Btn variant={fav ? 'selected' : 'outline'} icon={fav ? 'star' : 'star-outline'} label={fav ? 'Saved' : 'Add to favourites'} onPress={() => toggleFav(e.i)} /> : null}
          {onCorrect ? <Btn variant="secondary" icon="create-outline" label="Suggest correction" onPress={() => { onClose(); onCorrect(e); }} /> : null}
        </View>
      </>) : null}
    </Sheet>
  );
}
export function EntryCard({ e, onCorrect, onOpen, delay = 0 }: { e: Entry; onCorrect?: () => void; onOpen?: () => void; delay?: number }) {
  const { t, s, toggleFav } = useApp();
  const fav = s.favorites.includes(e.i);
  const inner = (
    <Card delay={delay} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Text style={{ color: t.ink, fontSize: 24 * s.scale, fontWeight: '700', flex: 1 }}>{e.x}</Text>
        <SoonBtn />
        <IconBtn icon={fav ? 'star' : 'star-outline'} label={fav ? 'Remove from favourites' : 'Add to favourites'} variant="plain" gold={fav} onPress={() => toggleFav(e.i)} />
      </View>
      <Text style={{ color: t.ink, fontSize: 16 * s.scale }}><Text style={{ color: t.mute }}>English: </Text>{e.e}{e.p ? `  ·  ${e.p}` : ''}</Text>
      <Text style={{ color: t.ink, fontSize: 16 * s.scale }}><Text style={{ color: t.mute }}>Amharic: </Text>{e.a}</Text>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 4, flexWrap: 'wrap', alignItems: 'center' }}><Chip kind="wa" label="Not yet reviewed" /><Chip label="Karatte" /><Text style={{ color: t.mute, fontSize: 12 }}>p. {e.g}</Text></View>
      <View style={{ flexDirection: 'row', marginTop: 6 }}><Btn size="sm" variant={fav ? 'selected' : 'outline'} icon={fav ? 'star' : 'star-outline'} label={fav ? 'Saved to favourites' : 'Add to Favorite'} onPress={() => toggleFav(e.i)} /></View>
      {onCorrect && !onOpen ? <View style={{ marginTop: 4 }}><Btn variant="secondary" size="sm" icon="create-outline" label="Suggest a correction" onPress={onCorrect} /></View> : null}
    </Card>
  );
  return onOpen ? <Press onPress={onOpen} accessibilityRole="button" accessibilityLabel={`${e.x}, ${e.e}. Open details`}>{inner}</Press> : inner;
}
/* ---------- design-poster components: gradient tiles, bot avatar, honest "not available yet" controls ---------- */
export const GRAD: Record<string, string[]> = { dict: ['#C94E08', '#9F2F06'], learn: ['#7C3AED', '#5B21B6'], chat: ['#2D6BFF', '#1B3FC4'], tr: ['#0A875A', '#036545'], gold: ['#FFC83D', '#F59E0B'] };
export function Tile({ k, title, sub, icon, onPress, delay = 0, width = '47.5%', minHeight = 112 }: { k: string; title: string; sub?: string; icon: IconName; onPress: () => void; delay?: number; width?: string; minHeight?: number }) {
  return (
    <FadeIn delay={delay} style={{ width: width as never }}>
      <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={sub ? `${title}. ${sub}` : title} style={{ borderRadius: 20, overflow: 'hidden' }}>
        <LinearGradient colors={GRAD[k] as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 14, minHeight, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Ionicons name={icon} size={32} color="#fff" />
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 17, textAlign: 'center' }}>{title}</Text>
          {sub ? <Text style={{ color: '#fff', fontSize: 12.5, textAlign: 'center', opacity: 0.95 }}>{sub}</Text> : null}
        </LinearGradient>
      </Press>
    </FadeIn>
  );
}
export function GoldBtn({ label, onPress, icon }: { label: string; onPress: () => void; icon?: IconName }) {
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ borderRadius: 14, overflow: 'hidden' }}>
      <LinearGradient colors={GRAD.gold as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18 }}>
        {icon ? <Ionicons name={icon} size={18} color="#1A0F00" /> : null}<Text style={{ color: '#1A0F00', fontWeight: '700', fontSize: 16 }}>{label}</Text>
      </LinearGradient>
    </Press>
  );
}
export function BotAvatar({ size = 38 }: { size?: number }) {
  return <View accessibilityLabel="AI assistant" style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}><LinearGradient colors={['#3B82F6', '#1D4ED8']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="hardware-chip" size={size * 0.55} color="#fff" /></LinearGradient></View>;
}
export const LISTEN_WHY = 'Audio for Afaa Xonso needs recordings from native speakers, reviewed by the community. No text-to-speech is used because it would pronounce Konso words wrongly. You can help by recording words in More › Record a word.';
export const VOICE_WHY = 'Speech recognition for Afaa Xonso needs recorded speech from native speakers first. It is on the roadmap and will be added once there is enough consented, reviewed audio.';
export const soon = (what: string, why: string) => Alert.alert(`${what} is not available yet`, why);
export function SoonBtn({ label = 'Listen (not available yet)' }: { label?: string }) {
  return <IconBtn icon="volume-high-outline" label={label} variant="tonal" onPress={() => soon('Listening', LISTEN_WHY)} />;
}
export const s = { row: { flexDirection: 'row' as const, gap: 8, flexWrap: 'wrap' as const } };

/* ---------- floating action button and progress ring ---------- */
export function Fab({ icon = 'add', label, onPress }: { icon?: IconName; label: string; onPress: () => void }) {
  const { t } = useApp();
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', right: 16, bottom: 16 }}>
      <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ width: 58, height: 58, borderRadius: 29, overflow: 'hidden', elevation: 8, shadowColor: t.accent, shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }}>
        <LinearGradient colors={['#FFA02E', '#F27608']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={28} color="#2A1400" /></LinearGradient>
      </Press>
    </View>
  );
}
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
export function ProgressRing({ value, size = 150, label, sub }: { value: number; size?: number; label?: string; sub?: string }) {
  const { t } = useApp(); const r = size / 2 - 11; const c = 2 * Math.PI * r;
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { go(v, Math.max(0, Math.min(100, value)) / 100, { ms: 800, native: false }); }, [value]);
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={`${label || value + '%'} ${sub || ''}`} accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }} style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs><SvgGradient id="ring" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFD25C" /><Stop offset="1" stopColor="#FF8A1F" /></SvgGradient></Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.line} strokeWidth={12} fill="none" />
        <AnimatedCircle cx={size / 2} cy={size / 2} r={r} stroke="url(#ring)" strokeWidth={12} strokeLinecap="round" fill="none" strokeDasharray={`${c}`} strokeDashoffset={v.interpolate({ inputRange: [0, 1], outputRange: [c, 0] }) as never} rotation={-90} origin={`${size / 2}, ${size / 2}`} />
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: t.ink, fontSize: size * 0.24, fontWeight: '700' }}>{label ?? `${Math.round(value)}%`}</Text>
        {sub ? <Text style={{ color: t.mute, fontSize: 12 }}>{sub}</Text> : null}
      </View>
    </View>
  );
}
