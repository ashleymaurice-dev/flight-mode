import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getCustomCards, saveCustomCards } from '@/lib/store';

// Written so they never name a specific trigger.
const BUILT_IN = [
  'I have misophonia. Certain everyday sounds set off a strong fight-or-flight reaction in my body. It isn\'t about you, and I can\'t just ignore it.',
  'I need to step out for a few minutes. I\'m okay. I\'ll be right back.',
  'Would you mind if I put my headphones on? It helps me stay focused and calm.',
  'It helps me a lot to have background noise or to be able to move around. Small changes make a big difference.',
  'Talking about it in the moment makes it worse. Can we talk later?',
];

export default function CardsScreen() {
  const theme = useTheme();
  const [custom, setCustom] = useState<string[]>(() => getCustomCards());
  const [showing, setShowing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const add = () => {
    const t = draft.trim();
    if (!t) return;
    const next = [t, ...custom];
    setCustom(next);
    saveCustomCards(next);
    setDraft('');
  };

  const remove = (t: string) => {
    const next = custom.filter((c) => c !== t);
    setCustom(next);
    saveCustomCards(next);
  };

  return (
    <Screen title="Explain it for me" subtitle="Tap a card to show it full screen. Hand someone your phone instead of finding the words.">
      {[...custom, ...BUILT_IN].map((t) => {
        const mine = custom.includes(t);
        return (
          <Pressable
            key={t}
            onPress={() => setShowing(t)}
            onLongPress={mine ? () => remove(t) : undefined}
            accessibilityRole="button"
            style={[styles.card, { backgroundColor: mine ? theme.accentSoft : theme.backgroundElement }]}>
            <Text style={[styles.cardText, { color: theme.text }]}>{t}</Text>
            {mine ? <Text style={{ color: theme.textSecondary, fontSize: 12 }}>Yours · long-press to remove</Text> : null}
          </Pressable>
        );
      })}

      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        <Text style={{ color: theme.textSecondary, fontWeight: '600' }}>Write your own</Text>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Something you often need to say…"
          placeholderTextColor={theme.textSecondary}
          multiline
          style={[styles.input, { color: theme.text, backgroundColor: theme.background }]}
        />
        <Pressable onPress={add} style={[styles.addBtn, { backgroundColor: theme.accent }]} accessibilityRole="button">
          <Text style={{ color: theme.onAccent, fontWeight: '700' }}>Save card</Text>
        </Pressable>
      </View>

      <Modal visible={showing !== null} animationType="fade" onRequestClose={() => setShowing(null)}>
        <Pressable style={{ flex: 1 }} onPress={() => setShowing(null)} accessibilityLabel="Close card">
          <SafeAreaView style={[styles.full, { backgroundColor: theme.accent }]}>
            <Text style={[styles.fullText, { color: theme.onAccent }]}>{showing}</Text>
            <Text style={{ color: theme.onAccent, opacity: 0.7 }}>Tap anywhere to close</Text>
          </SafeAreaView>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, padding: Spacing.three, gap: Spacing.two },
  cardText: { fontSize: 17, lineHeight: 24 },
  input: { minHeight: 70, borderRadius: 12, padding: Spacing.three, fontSize: 16 },
  addBtn: { borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  full: { flex: 1, padding: Spacing.five, justifyContent: 'center', gap: Spacing.five },
  fullText: { fontSize: 32, lineHeight: 42, fontWeight: '700' },
});
