import React from 'react';
import { View, Text, TextInput, ScrollView, TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from './store';
import { Entry, SOURCE, STATUS_LABEL } from './dictionary';
import { FadeIn, Press } from './anim';

export function Screen({ title, sub, children, scroll = true, color }: { title: string; sub?: string; children: React.ReactNode; scroll?: boolean; color?: string }) {
  const { t } = useApp();
  const body = <View style={{ padding: 20, paddingTop: 10, gap: 12, flex: scroll ? undefined : 1 }}>{children}</View>;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: t.bg }}>
      <FadeIn y={-8} style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 6, height: 28, borderRadius: 3, backgroundColor: color || t.accent }} />
          <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '700', color: t.ink }}>{title}</Text>
        </View>
        {sub ? <Text style={{ color: t.mute, marginTop: 2, marginLeft: 16 }}>{sub}</Text> : null}
      </FadeIn>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled">{body}</ScrollView> : <View style={{ flex: 1 }}>{body}</View>}
    </SafeAreaView>
  );
}
export function Card({ children, style, delay = 0, bg }: { children: React.ReactNode; style?: object; delay?: number; bg?: string }) {
  const { t } = useApp();
  return <FadeIn delay={delay}><View style={[{ backgroundColor: bg || t.card, borderColor: t.line, borderWidth: bg ? 0 : 1, borderRadius: 18, padding: 14 }, style]}>{children}</View></FadeIn>;
}
export function Chip({ label, kind = 'plain', onPress, on }: { label: string; kind?: 'ok' | 'wa' | 'ai' | 'plain'; onPress?: () => void; on?: boolean }) {
  const { t } = useApp();
  const m = { ok: [t.okBg, t.ok], wa: [t.waBg, t.wa], ai: [t.aiBg, t.ai], plain: [on ? t.accent : t.card, on ? t.onAccent : t.ink] }[kind];
  const inner = (
    <View style={{ backgroundColor: m[0], borderRadius: 999, paddingHorizontal: 12, paddingVertical: onPress ? 9 : 4, borderWidth: kind === 'plain' ? 1 : 0, borderColor: on ? t.accent : t.line }}>
      <Text style={{ color: m[1], fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </View>
  );
  return onPress ? <Press onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }}>{inner}</Press> : inner;
}
export function Btn({ label, onPress, ghost, disabled, color }: { label: string; onPress: () => void; ghost?: boolean; disabled?: boolean; color?: string }) {
  const { t } = useApp();
  return (
    <Press onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={{ minHeight: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, opacity: disabled ? 0.5 : 1,
        backgroundColor: ghost ? t.card : color || t.accent, borderWidth: ghost ? 1 : 0, borderColor: t.line }}>
      <Text style={{ fontWeight: '600', color: ghost ? t.ink : t.onAccent }}>{label}</Text>
    </Press>
  );
}
export function Field(p: TextInputProps & { label?: string }) {
  const { t } = useApp();
  return (
    <View>
      {p.label ? <Text style={{ color: t.mute, fontSize: 13, marginBottom: 4 }}>{p.label}</Text> : null}
      <TextInput placeholderTextColor={t.mute} accessibilityLabel={p.label || p.placeholder} {...p}
        style={[{ minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, color: t.ink, paddingHorizontal: 14, fontSize: 16 }, p.style]} />
    </View>
  );
}
export function EntryCard({ e, onCorrect, delay = 0 }: { e: Entry; onCorrect?: () => void; delay?: number }) {
  const { t, s } = useApp();
  return (
    <Card delay={delay}>
      <Text style={{ color: t.mute, fontSize: 13 }}>{e.e}{e.p ? `  ·  ${e.p}` : ''}</Text>
      <Text style={{ color: t.accent, fontSize: 24 * s.scale, fontWeight: '700', marginTop: 2 }}>{e.x}</Text>
      <Text style={{ color: t.ink, fontSize: 17 * s.scale }}>{e.a}</Text>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}><Chip kind="wa" label={STATUS_LABEL} /><Chip label="Karatte" /></View>
      <Text style={{ color: t.mute, fontSize: 12, marginTop: 6 }}>{SOURCE}, p. {e.g}</Text>
      {onCorrect ? <View style={{ marginTop: 8 }}><Btn ghost label="Suggest a correction" onPress={onCorrect} /></View> : null}
    </Card>
  );
}
export const s = { row: { flexDirection: 'row' as const, gap: 8, flexWrap: 'wrap' as const } };
