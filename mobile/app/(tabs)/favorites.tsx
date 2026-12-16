import { useState } from 'react';
import { router } from 'expo-router';
import { Screen, Btn, EntryCard, EmptyState, WordDetail } from '../../src/ui';
import { useApp } from '../../src/store';
import { BY_ID, Entry } from '../../src/dictionary';

export default function Favorites() {
  const { s } = useApp();
  const [sel, setSel] = useState<Entry | null>(null);
  const items = s.favorites.map((id) => BY_ID.get(id)).filter(Boolean) as Entry[];
  return (
    <Screen title="Favourites" sub={`${items.length} saved word${items.length === 1 ? '' : 's'}`}>
      <Btn variant="outline" size="sm" icon="chevron-back" label="Back" onPress={() => router.back()} />
      {items.length ? items.map((e, i) => <EntryCard key={e.i} e={e} delay={i * 40} onOpen={() => setSel(e)} />)
        : <EmptyState icon="star-outline" title="No favourites yet" text="Tap the star on any dictionary or translation result to keep it here." />}
      <WordDetail e={sel} onClose={() => setSel(null)} onCorrect={(e) => router.push({ pathname: '/community', params: { en: e.e, x: e.x, am: e.a } })} />
    </Screen>
  );
}
