import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function ShowCard() {
  const theme = useTheme();
  const { text } = useLocalSearchParams<{ text: string }>();
  return (
    <Pressable style={{ flex: 1 }} onPress={() => router.back()} accessibilityLabel="Close card">
      <SafeAreaView style={[styles.full, { backgroundColor: theme.accent }]}>
        <Text style={[styles.text, { color: theme.onAccent }]}>{text}</Text>
        <Text style={{ color: theme.onAccent, opacity: 0.7 }}>Tap anywhere to close</Text>
      </SafeAreaView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1, padding: Spacing.five, justifyContent: 'center', gap: Spacing.five },
  text: { fontSize: 32, lineHeight: 42, fontWeight: '700' },
});
