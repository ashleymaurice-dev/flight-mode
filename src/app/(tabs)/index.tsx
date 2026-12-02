import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, type AudioSource } from 'expo-audio';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Mode = 'off' | 'slow' | 'fast';
type Sound = { key: string; name: string; blurb: string; emoji: string; sources: Record<Mode, AudioSource> };

// Placeholder sounds generated in code. Swap for real recordings later.
// The -8d files are pre-made so the movement keeps going with the screen locked.
const SOUNDS: Sound[] = [
  {
    key: 'cabin', name: 'Cabin hum', blurb: 'Low engine drone', emoji: '✈️',
    sources: { off: require('@/assets/sounds/cabin-hum.wav'), slow: require('@/assets/sounds/cabin-hum-8d-slow.wav'), fast: require('@/assets/sounds/cabin-hum-8d-fast.wav') },
  },
  {
    key: 'wind', name: 'Wind', blurb: 'Gusts that rise and fall', emoji: '🌬️',
    sources: { off: require('@/assets/sounds/wind.wav'), slow: require('@/assets/sounds/wind-8d-slow.wav'), fast: require('@/assets/sounds/wind-8d-fast.wav') },
  },
  {
    key: 'rain', name: 'Rain', blurb: 'Steady hiss with drops', emoji: '🌧️',
    sources: { off: require('@/assets/sounds/rain.wav'), slow: require('@/assets/sounds/rain-8d-slow.wav'), fast: require('@/assets/sounds/rain-8d-fast.wav') },
  },
  {
    key: 'deep', name: 'Deep noise', blurb: 'Soft, smooth rumble', emoji: '🌊',
    sources: { off: require('@/assets/sounds/deep-noise.wav'), slow: require('@/assets/sounds/deep-noise-8d-slow.wav'), fast: require('@/assets/sounds/deep-noise-8d-fast.wav') },
  },
];

const VOLUMES = [0.25, 0.5, 0.75, 1];
// Tiny broadcast so the 8D switch can tell every sound to swap files right away.
const modeListeners = new Set<(m: Mode) => void>();
const stopListeners = new Set<() => void>();
function onStopAll(fn: () => void) {
  stopListeners.add(fn);
  return () => {
    stopListeners.delete(fn);
  };
}
function onModeChange(fn: (m: Mode) => void) {
  modeListeners.add(fn);
  return () => {
    modeListeners.delete(fn);
  };
}

const MODES: { key: Mode; label: string }[] = [
  { key: 'off', label: 'Off' },
  { key: 'slow', label: 'Slow' },
  { key: 'fast', label: 'Fast' },
];

export default function SoundsScreen() {
  const theme = useTheme();
  const [mode, setMode] = useState<Mode>('off');

  useEffect(() => {
    // Keep playing with the screen locked or the app in the background,
    // and alongside the user's own music.
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'mixWithOthers' });
  }, []);

  return (
    <Screen title="Busy sounds" subtitle="Busy beats quiet. Layer a few to give your brain more to hold onto.">
      <Pressable
        onPress={() => stopListeners.forEach((fn) => fn())}
        accessibilityRole="button"
        accessibilityLabel="Stop all sounds"
        style={({ pressed }) => [styles.stopAll, { backgroundColor: theme.text, opacity: pressed ? 0.8 : 1 }]}>
        <Text style={[styles.stopAllText, { color: theme.background }]}>■  Stop all</Text>
      </Pressable>
      <View style={[styles.card, { backgroundColor: mode === 'off' ? theme.backgroundElement : theme.accentSoft }]}>
        <View style={styles.main}>
          <Text style={styles.emoji}>🎧</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: theme.text }]}>8D mode</Text>
            <Text style={[styles.blurb, { color: theme.textSecondary }]}>Sounds slowly circle around your head. Headphones only.</Text>
          </View>
        </View>
        <View style={[styles.segment, { backgroundColor: theme.background }]}>
          {MODES.map((m) => {
            const on = m.key === mode;
            return (
              <Pressable
                key={m.key}
                onPress={() => {
                  if (m.key === mode) return;
                  setMode(m.key);
                  modeListeners.forEach((fn) => fn(m.key));
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`8D mode ${m.label}`}
                style={[styles.segBtn, on && { backgroundColor: theme.accent }]}>
                <Text style={{ color: on ? theme.onAccent : theme.text, fontWeight: '700' }}>{m.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {SOUNDS.map((s) => (
        <SoundRow key={s.key} sound={s} mode={mode} />
      ))}
    </Screen>
  );
}

function SoundRow({ sound, mode }: { sound: Sound; mode: Mode }) {
  const theme = useTheme();
  const player = useAudioPlayer(sound.sources.off);
  const status = useAudioPlayerStatus(player);
  const [volIdx, setVolIdx] = useState(1);
  const playing = status.playing;

  // When 8D mode changes, swap to the moving (or normal) version and keep playing.
  useEffect(
    () =>
      onModeChange((m) => {
        const wasPlaying = player.playing;
        player.replace(sound.sources[m]);
        player.loop = true;
        player.volume = VOLUMES[volIdx];
        if (wasPlaying) player.play();
      }),
    [player, sound, volIdx],
  );

  useEffect(() => onStopAll(() => player.pause()), [player]);

  const toggle = () => {
    if (playing) return player.pause();
    // expo-audio players are meant to be configured by assigning properties.
    // eslint-disable-next-line react-hooks/immutability
    player.loop = true;
     
    player.volume = VOLUMES[volIdx];
    player.play();
  };
  const setVolume = (i: number) => {
    setVolIdx(i);
    // eslint-disable-next-line react-hooks/immutability
    player.volume = VOLUMES[i];
  };

  return (
    <View style={[styles.card, { backgroundColor: playing ? theme.accentSoft : theme.backgroundElement }]}>
      <Pressable
        onPress={toggle}
        style={styles.main}
        accessibilityRole="button"
        accessibilityLabel={`${playing ? 'Pause' : 'Play'} ${sound.name}`}>
        <Text style={styles.emoji}>{sound.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: theme.text }]}>{sound.name}</Text>
          <Text style={[styles.blurb, { color: theme.textSecondary }]}>{sound.blurb}</Text>
        </View>
        <View style={[styles.playBtn, { backgroundColor: playing ? theme.accent : theme.backgroundSelected }]}>
          <Text style={[styles.playIcon, { color: playing ? theme.onAccent : theme.text }]}>{playing ? '❚❚' : '▶'}</Text>
        </View>
      </Pressable>
      <View style={styles.volRow}>
        <Text style={[styles.volLabel, { color: theme.textSecondary }]}>Volume</Text>
        {VOLUMES.map((v, i) => (
          <Pressable
            key={v}
            onPress={() => setVolume(i)}
            accessibilityLabel={`${sound.name} volume ${i + 1} of ${VOLUMES.length}`}
            style={[styles.volDot, { height: 10 + i * 6, backgroundColor: i <= volIdx ? theme.accent : theme.backgroundSelected }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, padding: Spacing.three, gap: Spacing.three },
  main: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  emoji: { fontSize: 32 },
  name: { fontSize: 18, fontWeight: '600' },
  blurb: { fontSize: 14 },
  playBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  playIcon: { fontSize: 16, fontWeight: '700' },
  volRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.two },
  volLabel: { fontSize: 13, marginRight: Spacing.two, alignSelf: 'center' },
  volDot: { width: 28, borderRadius: 6 },
  stopAll: { borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  stopAllText: { fontSize: 17, fontWeight: '700' },
  segment: { flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
});
