import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, type AudioSource } from 'expo-audio';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Sound = { key: string; name: string; blurb: string; emoji: string; source: AudioSource };

// Placeholder sounds generated in code. Swap for real recordings later.
const SOUNDS: Sound[] = [
  { key: 'cabin', name: 'Cabin hum', blurb: 'Low engine drone', emoji: '✈️', source: require('@/assets/sounds/cabin-hum.wav') },
  { key: 'wind', name: 'Wind', blurb: 'Gusts that rise and fall', emoji: '🌬️', source: require('@/assets/sounds/wind.wav') },
  { key: 'rain', name: 'Rain', blurb: 'Steady hiss with drops', emoji: '🌧️', source: require('@/assets/sounds/rain.wav') },
  { key: 'deep', name: 'Deep noise', blurb: 'Soft, smooth rumble', emoji: '🌊', source: require('@/assets/sounds/deep-noise.wav') },
];

const VOLUMES = [0.25, 0.5, 0.75, 1];

export default function SoundsScreen() {
  useEffect(() => {
    // Keep playing with the screen locked or the app in the background,
    // and alongside the user's own music.
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'mixWithOthers' });
  }, []);

  return (
    <Screen title="Busy sounds" subtitle="Busy beats quiet. Layer a few to give your brain more to hold onto.">
      {SOUNDS.map((s) => (
        <SoundRow key={s.key} sound={s} />
      ))}
    </Screen>
  );
}

function SoundRow({ sound }: { sound: Sound }) {
  const theme = useTheme();
  const player = useAudioPlayer(sound.source);
  const status = useAudioPlayerStatus(player);
  const [volIdx, setVolIdx] = useState(1);

  const playing = status.playing;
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
});
