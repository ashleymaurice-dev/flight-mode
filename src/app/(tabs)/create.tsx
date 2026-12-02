import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type GestureResponderEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { getDump, saveDump, type DumpItem } from "@/lib/store";

type Section = "doodle" | "dump" | "spark";

const SECTIONS: { key: Section; label: string }[] = [
  { key: "doodle", label: "Doodle" },
  { key: "dump", label: "Brain dump" },
  { key: "spark", label: "Spark" },
];

// Quick creative prompts. Kept trigger-safe: nothing about food, mouths or people's habits.
const SPARKS = [
  "Design the perfect workspace for yourself. Where is it, and what does it feel like?",
  "Invent a brand-new skydiving formation and give it a name.",
  "Draw the view from an airplane window at sunrise.",
  "If your mood right now were weather, what would it be?",
  "Design a creature that lives in the clouds.",
  "Make up a holiday. What do people do on it?",
  "Draw a map of a made-up island.",
  "Name three things you can see right now, then draw one from memory.",
  "Invent a new color and describe how it feels.",
  "Design the cover of a book about your life.",
  "If you could teleport anywhere for 10 minutes, where would you go?",
  "Draw a pattern that keeps repeating until it fills the page.",
  "Invent a sport that could only be played in zero gravity.",
  "Design a logo for a band that doesn't exist yet.",
  "What would your dream house have that no normal house has?",
  "Draw something using only circles.",
  "Write a six-word story about today.",
  "Design a patch for a mission to Mars.",
  "Invent a tool that would make your job easier.",
  "Draw the sky the way it looks from 13,000 feet.",
];

const COLORS = [
  "#3E7C74",
  "#7F77DD",
  "#D85A30",
  "#EF9F27",
  "#378ADD",
  "#D4537E",
];

export default function CreateScreen() {
  const theme = useTheme();
  const [section, setSection] = useState<Section>("doodle");
  const [sparkIdx, setSparkIdx] = useState(0);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.background }}
      edges={["top", "bottom"]}
    >
      <View style={styles.inner}>
        <Text style={[styles.title, { color: theme.text }]}>Create</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Give your mind something to run with.
        </Text>

        <View
          style={[styles.segment, { backgroundColor: theme.backgroundElement }]}
        >
          {SECTIONS.map((s) => {
            const on = s.key === section;
            return (
              <Pressable
                key={s.key}
                onPress={() => setSection(s.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[styles.segBtn, on && { backgroundColor: theme.accent }]}
              >
                <Text
                  style={{
                    color: on ? theme.onAccent : theme.text,
                    fontWeight: "700",
                  }}
                >
                  {s.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {section === "doodle" ? <Doodle /> : null}
        {section === "dump" ? <BrainDump /> : null}
        {section === "spark" ? (
          <Spark
            text={SPARKS[sparkIdx]}
            onAnother={() =>
              setSparkIdx(
                (i) =>
                  (i + 1 + Math.floor(Math.random() * (SPARKS.length - 1))) %
                  SPARKS.length,
              )
            }
            onDoodle={() => setSection("doodle")}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

type Stroke = { color: string; d: string };

function Doodle() {
  const theme = useTheme();
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [current, setCurrent] = useState<Stroke | null>(null);
  const [color, setColor] = useState(COLORS[0]);

  const point = (e: GestureResponderEvent) =>
    `${Math.round(e.nativeEvent.locationX)},${Math.round(e.nativeEvent.locationY)}`;

  const start = (e: GestureResponderEvent) =>
    setCurrent({ color, d: `M${point(e)}` });
  const move = (e: GestureResponderEvent) =>
    setCurrent((c) => (c ? { ...c, d: `${c.d} L${point(e)}` } : c));
  const end = () => {
    if (current) setStrokes((s) => [...s, current]);
    setCurrent(null);
  };

  return (
    <View
      style={{
        flex: 1,
        gap: Spacing.three,
        paddingBottom: BottomTabInset + Spacing.three,
      }}
    >
      <View
        style={[
          styles.canvas,
          {
            borderColor: theme.backgroundSelected,
            backgroundColor: theme.backgroundElement,
          },
        ]}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={start}
        onResponderMove={move}
        onResponderRelease={end}
        onResponderTerminate={end}
        accessibilityLabel="Drawing area"
      >
        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
          {strokes.map((s, i) => (
            <Path
              key={i}
              d={s.d}
              stroke={s.color}
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {current ? (
            <Path
              d={current.d}
              stroke={current.color}
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
        </Svg>
        {strokes.length === 0 && !current ? (
          <Text
            style={[styles.hint, { color: theme.textSecondary }]}
            pointerEvents="none"
          >
            Scribble anything. Nothing here is saved.
          </Text>
        ) : null}
      </View>

      <View style={styles.toolRow}>
        {COLORS.map((c) => (
          <Pressable
            key={c}
            onPress={() => setColor(c)}
            accessibilityRole="button"
            accessibilityLabel={`Color ${c}`}
            accessibilityState={{ selected: c === color }}
            style={[
              styles.swatch,
              {
                backgroundColor: c,
                borderColor: c === color ? theme.text : "transparent",
              },
            ]}
          />
        ))}
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={() => setStrokes((s) => s.slice(0, -1))}
          accessibilityRole="button"
          hitSlop={8}
        >
          <Text style={[styles.tool, { color: theme.accent }]}>Undo</Text>
        </Pressable>
        <Pressable
          onPress={() => setStrokes([])}
          accessibilityRole="button"
          hitSlop={8}
        >
          <Text style={[styles.tool, { color: theme.accent }]}>Clear</Text>
        </Pressable>
      </View>
    </View>
  );
}

function BrainDump() {
  const theme = useTheme();
  const [items, setItems] = useState<DumpItem[]>(() => getDump());
  const [draft, setDraft] = useState("");

  const update = (next: DumpItem[]) => {
    setItems(next);
    saveDump(next);
  };

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    update([{ id: `${Date.now()}`, text, at: Date.now() }, ...items]);
    setDraft("");
  };

  return (
    <View style={{ flex: 1, gap: Spacing.three }}>
      <View style={styles.row}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={add}
          submitBehavior="submit"
          returnKeyType="done"
          placeholder="Type a thought and hit return…"
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.input,
            {
              flex: 1,
              color: theme.text,
              backgroundColor: theme.backgroundElement,
            },
          ]}
        />
        <Pressable
          onPress={add}
          accessibilityRole="button"
          style={[styles.addBtn, { backgroundColor: theme.accent }]}
        >
          <Text style={{ color: theme.onAccent, fontWeight: "700" }}>Add</Text>
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={{
          gap: Spacing.two,
          paddingBottom: BottomTabInset + Spacing.five,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {items.length === 0 ? (
          <Text style={{ color: theme.textSecondary }}>
            Get it out of your head. One line per thought. No folders, no
            sorting.
          </Text>
        ) : null}
        {items.map((it) => (
          <Pressable
            key={it.id}
            onLongPress={() => update(items.filter((x) => x.id !== it.id))}
            style={[
              styles.dumpItem,
              { backgroundColor: theme.backgroundElement },
            ]}
          >
            <Text style={{ color: theme.text, fontSize: 16 }}>{it.text}</Text>
          </Pressable>
        ))}
        {items.length > 0 ? (
          <View style={styles.dumpFooter}>
            <Text style={{ color: theme.textSecondary, fontSize: 12, flex: 1 }}>
              Long-press a thought to remove it. Saved only on this phone.
            </Text>
            <Pressable
              onPress={() =>
                Alert.alert(
                  "Clear all thoughts?",
                  "This removes everything in your brain dump.",
                  [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Clear all",
                      style: "destructive",
                      onPress: () => update([]),
                    },
                  ],
                )
              }
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={[styles.tool, { color: theme.accent }]}>
                Clear all
              </Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Spark({
  text,
  onAnother,
  onDoodle,
}: {
  text: string;
  onAnother: () => void;
  onDoodle: () => void;
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        flex: 1,
        gap: Spacing.three,
        paddingBottom: BottomTabInset + Spacing.three,
      }}
    >
      <View style={[styles.sparkCard, { backgroundColor: theme.accentSoft }]}>
        <Text style={{ color: theme.textSecondary, fontWeight: "600" }}>
          Quick prompt
        </Text>
        <Text style={[styles.sparkText, { color: theme.text }]}>{text}</Text>
        <Text style={{ color: theme.textSecondary }}>
          Draw it, write it, or just think about it.
        </Text>
      </View>
      <View style={styles.row}>
        <Pressable
          onPress={onAnother}
          accessibilityRole="button"
          style={[styles.btn, { backgroundColor: theme.backgroundElement }]}
        >
          <Text style={{ color: theme.text, fontWeight: "700" }}>
            ↻ Another
          </Text>
        </Pressable>
        <Pressable
          onPress={onDoodle}
          accessibilityRole="button"
          style={[styles.btn, { backgroundColor: theme.accent }]}
        >
          <Text style={{ color: theme.onAccent, fontWeight: "700" }}>
            ✎ Doodle it
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  inner: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  title: { fontSize: 34, fontWeight: "700", marginTop: Spacing.four },
  subtitle: { fontSize: 16, lineHeight: 22, marginTop: -Spacing.two },
  segment: { flexDirection: "row", borderRadius: 14, padding: 4, gap: 4 },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  canvas: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  hint: { fontSize: 15 },
  toolRow: { flexDirection: "row", alignItems: "center", gap: Spacing.two },
  swatch: { width: 30, height: 30, borderRadius: 15, borderWidth: 3 },
  tool: { fontSize: 16, fontWeight: "700", marginLeft: Spacing.two },
  input: { borderRadius: 14, padding: Spacing.three, fontSize: 16 },
  dumpItem: { borderRadius: 12, padding: Spacing.three },
  dumpFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  sparkCard: {
    flex: 1,
    borderRadius: 24,
    padding: Spacing.four,
    justifyContent: "center",
    gap: Spacing.three,
  },
  sparkText: { fontSize: 26, lineHeight: 34, fontWeight: "700" },
  row: { flexDirection: "row", gap: Spacing.three },
  addBtn: {
    borderRadius: 14,
    paddingHorizontal: Spacing.four,
    justifyContent: "center",
  },
  btn: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
});
