import React from 'react';
import { View, Text, Pressable, TextInput, ScrollView, StyleSheet, TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from './store';
import { Entry, SOURCE, STATUS_LABEL } from './dictionary';

export function Screen({ title, sub, children, scroll = true }: { title: string; sub?: string; children: React.ReactNode; scroll?: boolean }) {
  const { t } = useApp();
  const body = <View style={{ padding: 20, paddingTop: 8, gap: 12, flex: scroll ? undefined : 1 }}>{children}</View>;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '700', color: t.ink }}>{title}</Text>
        {sub ? <Text style={{ color: t.mute, marginTop: 2 }}>{sub}</Text> : null}
      </View>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled">{body}</ScrollView> : <View style={{ flex: 1 }}>{body}</View>}
    </SafeAreaView>
  );
}
export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  const { t } = useApp();
  return <View style={[{ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 16, padding: 14 }, style]}>{children}</View>;
}
export function Chip({ label, kind = 'plain', onPress, on }: { label: string; kind?: 'ok' | 'wa' | 'ai' | 'plain'; onPress?: () => void; on?: boolean }) {
  const { t } = useApp();
  const m = { ok: [t.okBg, t.ok], wa: [t.waBg, t.wa], ai: [t.aiBg, t.ai], plain: [on ? t.ink : t.card, on ? t.bg : t.ink] }[kind];
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : 'text'} accessibilityState={{ selected: !!on }}
      style={{ backgroundColor: m[0], borderRadius: 999, paddingHorizontal: 12, paddingVertical: onPress ? 9 : 4, borderWidth: kind === 'plain' ? 1 : 0, borderColor: t.line }}>
      <Text style={{ color: m[1], fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}
export function Btn({ label, onPress, ghost, disabled }: { label: string; onPress: () => void; ghost?: boolean; disabled?: boolean }) {
  const { t } = useApp();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={{ minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, opacity: disabled ? 0.5 : 1,
        backgroundColor: ghost ? t.card : t.accent, borderWidth: ghost ? 1 : 0, borderColor: t.line }}>
      <Text style={{ fontWeight: '600', color: ghost ? t.ink : t.onAccent }}>{label}</Text>
    </Pressable>
  );
}
export function Field(p: TextInputProps & { label?: string }) {
  const { t } = useApp();
  return (
    <View>
      {p.label ? <Text style={{ color: t.mute, fontSize: 13, marginBottom: 4 }}>{p.label}</Text> : null}
      <TextInput placeholderTextColor={t.mute} accessibilityLabel={p.label || p.placeholder} {...p}
        style={[{ minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, color: t.ink, paddingHorizontal: 14, fontSize: 16 }, p.style]} />
    </View>
  );
}
export function EntryCard({ e, onCorrect }: { e: Entry; onCorrect?: () => void }) {
  const { t, s } = useApp();
  return (
    <Card>
      <Text style={{ color: t.mute, fontSize: 13 }}>{e.e}{e.p ? `  ·  ${e.p}` : ''}</Text>
      <Text style={{ color: t.ink, fontSize: 24 * s.scale, fontWeight: '700', marginTop: 2 }}>{e.x}</Text>
      <Text style={{ color: t.ink, fontSize: 17 * s.scale }}>{e.a}</Text>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
        <Chip kind="wa" label={STATUS_LABEL} /><Chip label="Karatte" />
      </View>
      <Text style={{ color: t.mute, fontSize: 12, marginTop: 6 }}>{SOURCE}, p. {e.g}</Text>
      {onCorrect ? <View style={{ marginTop: 8 }}><Btn ghost label="Suggest a correction" onPress={onCorrect} /></View> : null}
    </Card>
  );
}
export const s = StyleSheet.create({ row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' } });
