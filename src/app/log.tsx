import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { addLog, deleteLog, getLogs, updateLog, type LogEntry, type Setting } from '@/lib/store';

const SETTING_PAIRS: [Setting, string, Setting, string][] = [
  ['quiet', '🔇 Quiet', 'noisy', '🔊 Noisy'],
  ['stuck', '🪑 Stuck', 'mobile', '🚶 Free to move'],
  ['one', '👤 One person', 'crowd', '👥 Crowd'],
];

export default function LogScreen() {
  const theme = useTheme();
  const [logs, setLogs] = useState<LogEntry[]>(() => getLogs());
  const [current, setCurrent] = useState<LogEntry | null>(null);

  const [now, setNow] = useState(() => Date.now());

  const refresh = () => {
    setLogs(getLogs());
  };

  const start = (kind: LogEntry['kind']) => {
    const entry = addLog({ kind, settings: [] });
    setCurrent(entry);
    setNow(entry.at);
    refresh();
  };

  const patch = (p: Partial<LogEntry>) => {
    if (!current) return;
    const next = { ...current, ...p };
    updateLog(current.id, p);
    setCurrent(next);
    refresh();
  };

  const toggleSetting = (pick: Setting, other: Setting) => {
    if (!current) return;
    const without = current.settings.filter((s) => s !== pick && s !== other);
    patch({ settings: current.settings.includes(pick) ? without : [...without, pick] });
  };

  const dayAgo = now - 24 * 3600 * 1000;
  const weekAgo = now - 7 * 24 * 3600 * 1000;
  const today = logs.filter((l) => l.at > dayAgo).length;
  const week = logs.filter((l) => l.at > weekAgo).length;

  return (
    <Screen title="Log it" subtitle="One tap. No describing, no explaining.">
      <View style={styles.bigRow}>
        <BigButton label="That happened" emoji="⚡" onPress={() => start('moment')} filled />
        <BigButton label="Stepping out" emoji="🚪" onPress={() => start('left-room')} />
      </View>

      {current ? (
        <View style={[styles.panel, { backgroundColor: theme.accentSoft }]}>
          <View style={styles.panelHead}>
            <Text style={[styles.saved, { color: theme.text }]}>✓ Saved. Add more only if you want.</Text>
            <Pressable onPress={() => setCurrent(null)} accessibilityRole="button" hitSlop={12}>
              <Text style={[styles.done, { color: theme.accent }]}>Done</Text>
            </Pressable>
          </View>

          <Text style={[styles.label, { color: theme.textSecondary }]}>How strong?</Text>
          <View style={styles.row}>
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <Chip key={n} label={String(n)} on={current.intensity === n} onPress={() => patch({ intensity: n })} grow />
            ))}
          </View>

          <Text style={[styles.label, { color: theme.textSecondary }]}>Where were you?</Text>
          {SETTING_PAIRS.map(([a, aLabel, b, bLabel]) => (
            <View key={a} style={styles.row}>
              <Chip label={aLabel} on={current.settings.includes(a)} onPress={() => toggleSetting(a, b)} grow />
              <Chip label={bLabel} on={current.settings.includes(b)} onPress={() => toggleSetting(b, a)} grow />
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.stats}>
        <Stat n={today} label="last 24 hours" />
        <Stat n={week} label="last 7 days" />
      </View>

      {logs.slice(0, 20).map((l) => (
        <Pressable
          key={l.id}
          onLongPress={() =>
            Alert.alert('Delete this entry?', undefined, [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => { deleteLog(l.id); if (current?.id === l.id) setCurrent(null); refresh(); } },
            ])
          }
          style={[styles.item, { backgroundColor: theme.backgroundElement }]}>
          <Text style={{ fontSize: 20 }}>{l.kind === 'left-room' ? '🚪' : '⚡'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.text, fontWeight: '600' }}>
              {new Date(l.at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
              {[l.intensity ? `strength ${l.intensity}` : null, ...l.settings.map(settingName)].filter(Boolean).join(' · ') || 'no details'}
            </Text>
          </View>
        </Pressable>
      ))}
      {logs.length > 0 ? (
        <Text style={{ color: theme.textSecondary, fontSize: 12, textAlign: 'center' }}>Long-press an entry to delete it. Everything stays on this phone.</Text>
      ) : null}
    </Screen>
  );
}

function settingName(s: Setting) {
  return { quiet: 'quiet', noisy: 'noisy', stuck: 'stuck', mobile: 'free to move', one: 'one person', crowd: 'crowd' }[s];
}

function BigButton({ label, emoji, onPress, filled }: { label: string; emoji: string; onPress: () => void; filled?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.big,
        { backgroundColor: filled ? theme.accent : theme.backgroundElement, opacity: pressed ? 0.8 : 1 },
      ]}>
      <Text style={{ fontSize: 34 }}>{emoji}</Text>
      <Text style={[styles.bigLabel, { color: filled ? theme.onAccent : theme.text }]}>{label}</Text>
    </Pressable>
  );
}

function Chip({ label, on, onPress, grow }: { label: string; on: boolean; onPress: () => void; grow?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[styles.chip, grow && { flex: 1 }, { backgroundColor: on ? theme.accent : theme.background }]}>
      <Text style={{ color: on ? theme.onAccent : theme.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: theme.backgroundElement }]}>
      <Text style={[styles.statN, { color: theme.text }]}>{n}</Text>
      <Text style={{ color: theme.textSecondary, fontSize: 13 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bigRow: { flexDirection: 'row', gap: Spacing.three },
  big: { flex: 1, borderRadius: 24, paddingVertical: Spacing.five, alignItems: 'center', gap: Spacing.two },
  bigLabel: { fontSize: 17, fontWeight: '700' },
  panel: { borderRadius: 20, padding: Spacing.three, gap: Spacing.two },
  panelHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  saved: { fontSize: 15, fontWeight: '600', flex: 1 },
  done: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', marginTop: Spacing.two },
  row: { flexDirection: 'row', gap: Spacing.two },
  chip: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center' },
  stats: { flexDirection: 'row', gap: Spacing.three },
  stat: { flex: 1, borderRadius: 16, padding: Spacing.three },
  statN: { fontSize: 28, fontWeight: '700' },
  item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, borderRadius: 14, padding: Spacing.three },
});
