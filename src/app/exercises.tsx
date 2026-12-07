import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { ChalkStill } from "../components/chalk-still";
import { ExerciseViewer } from "../components/exercise-viewer";
import { Rise } from "../components/motion";
import { Kicker } from "../components/cat-logo";
import { Shell } from "../components/shell";
import { exerciseById, exercises, groups, muscleLabel, type Group } from "../data/exercises";
import { usePrefs } from "../lib/prefs";
import { colors, font } from "../theme";

export default function Exercises() {
  const params = useLocalSearchParams<{ id?: string }>();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<Group | "All" | "Favourites">("All");
  const favs = usePrefs().account?.favorites ?? [];
  const [howTo, setHowTo] = useState(true);
  // The static HTML is built without the query string, so apply ?id= only after hydration.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const selected = (hydrated && exerciseById(params.id ?? "")) || exercises[0];

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises
      .filter((e) => group === "All" || (group === "Favourites" ? favs.includes(e.id) : e.group === group))
      .filter((e) => !q || `${e.name} ${e.group} ${e.equipment} ${e.primary.join(" ")}`.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [query, group, favs]);

  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const select = (id: string) => {
    router.setParams({ id });
    // On phones the demo sits above the list, so bring it back into view.
    if (typeof window !== "undefined" && window.innerWidth <= 820) scroller.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <Shell>
      <ScrollView ref={scroller}>
        <View style={styles.top} dataSet={{ only: "desk" }}>
          <Kicker size={20} style={styles.overview}>Exercise library</Kicker>
          <Text style={styles.count}>{exercises.length} exercises, drawn out on the board</Text>
        </View>
        <View style={styles.page} dataSet={{ pad: "page" }}>
          <Rise>
            <Kicker style={styles.eyebrow}>LEARN THE MOVE</Kicker>
            <Text style={styles.h1} dataSet={{ h1: "" }}>
              Exercises
            </Text>
            <Text style={styles.lede}>Pick a lift and watch it drawn out on the board, muscles marked in red chalk.</Text>
          </Rise>

          <View style={styles.cols} dataSet={{ stack: "detail-first" }}>
            <Rise delay={90} style={styles.listCol}>
              <View style={styles.search}>
                <Text style={styles.searchIcon}>⌕</Text>
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={`Search ${exercises.length} exercises`}
                  placeholderTextColor={colors.faint}
                  style={styles.searchInput}
                  accessibilityLabel="Search exercises"
                />
              </View>
              <View style={styles.chips}>
                {(favs.length ? (["All", "Favourites", ...groups] as const) : (["All", ...groups] as const)).map((g) => (
                  <Pressable key={g} onPress={() => setGroup(g)} style={[styles.chip, group === g && styles.chipOn]} accessibilityRole="button" accessibilityState={{ selected: group === g }}>
                    <Text style={[styles.chipText, group === g && styles.chipTextOn]}>{g === "Favourites" ? `♥ ${g}` : g}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.list}>
                {list.length === 0 && <Text style={styles.empty}>No exercises match “{query}”.</Text>}
                {list.map((e) => {
                  const on = e.id === selected.id;
                  return (
                    <Pressable key={e.id} onPress={() => select(e.id)} style={[styles.row, on && styles.rowOn]} accessibilityRole="button">
                      <ChalkStill exercise={e} style={on ? { ...styles.thumb, ...styles.thumbOn } : styles.thumb} zoom={1} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowName}>{e.name}</Text>
                        <Text style={styles.rowSub}>
                          {muscleLabel[e.primary[0]]} · {e.equipment}
                        </Text>
                      </View>
                      <Text style={styles.chev}>›</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Rise>

            <Rise delay={160} style={styles.detail}>
              <Kicker style={styles.detailGroup}>
                {selected.group.toUpperCase()} · {selected.equipment.toUpperCase()}
              </Kicker>
              <Text style={styles.detailName}>{selected.name}</Text>
              <ExerciseViewer key={selected.id} exercise={selected} height={420} />
              <View style={styles.muscles}>
                {selected.primary.map((m) => (
                  <View key={m} style={[styles.mChip, styles.mPrimary]}>
                    <View style={[styles.dot, { backgroundColor: colors.red }]} />
                    <Text style={styles.mText}>{muscleLabel[m]}</Text>
                  </View>
                ))}
                {selected.secondary.map((m) => (
                  <View key={m} style={styles.mChip}>
                    <View style={[styles.dot, styles.dotSoft]} />
                    <Text style={styles.mTextSoft}>{muscleLabel[m]}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.legend}>Dense hatching: main muscle · Light hatching: supporting muscle</Text>

              <Pressable style={styles.howHead} onPress={() => setHowTo((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: howTo }}>
                <Text style={styles.howTitle}>HOW TO</Text>
                <Text style={styles.howToggle}>{howTo ? "−" : "+"}</Text>
              </Pressable>
              {howTo &&
                selected.steps.map((s, i) => (
                  <View key={i} style={styles.step}>
                    <View style={styles.stepN}>
                      <Text style={styles.stepNText}>{i + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{s}</Text>
                  </View>
                ))}
            </Rise>
          </View>
        </View>
      </ScrollView>
    </Shell>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 36, paddingTop: 6, paddingBottom: 40 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 36, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
  overview: { fontFamily: font, fontSize: 15, fontWeight: "700", color: colors.ink },
  count: { fontFamily: font, color: colors.muted, fontSize: 14 },
  eyebrow: { marginTop: 24, fontFamily: font, fontSize: 11, letterSpacing: 1.4, color: colors.red, fontWeight: "800" },
  h1: { marginTop: 8, fontFamily: font, fontSize: 44, lineHeight: 48, fontWeight: "900", letterSpacing: -1.6, color: colors.ink },
  lede: { marginTop: 8, fontFamily: font, fontSize: 16, color: colors.muted },
  cols: { marginTop: 22, flexDirection: "row", gap: 18, alignItems: "flex-start" },
  listCol: { flex: 1, minWidth: 280 },
  search: { flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderRadius: 14, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.line },
  searchIcon: { fontSize: 18, color: colors.faint, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontFamily: font, fontSize: 15, color: colors.ink, outlineStyle: "none" } as object,
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  chipOn: { backgroundColor: colors.lime, borderColor: colors.lime },
  chipText: { fontFamily: font, fontSize: 13, fontWeight: "600", color: colors.ink },
  chipTextOn: { color: "#0E0E0E", fontWeight: "800" },
  list: { marginTop: 14, backgroundColor: colors.card, borderRadius: 22, padding: 6 },
  empty: { padding: 16, fontFamily: font, color: colors.muted },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, paddingHorizontal: 10, borderRadius: 12 },
  rowOn: { backgroundColor: colors.navActive },
  thumb: { width: 52, height: 52, borderRadius: 12 },
  thumbOn: { borderWidth: 2, borderColor: colors.lime },
  rowName: { fontFamily: font, fontSize: 15, fontWeight: "700", color: colors.ink },
  rowSub: { marginTop: 2, fontFamily: font, fontSize: 12, color: colors.muted },
  chev: { fontFamily: font, fontSize: 20, color: colors.faint },
  detail: { flex: 1.35, backgroundColor: colors.card, borderRadius: 26, padding: 20 },
  detailGroup: { fontFamily: font, fontSize: 11, letterSpacing: 1.2, color: colors.red, fontWeight: "800" },
  detailName: { marginTop: 6, marginBottom: 14, fontFamily: font, fontSize: 30, fontWeight: "900", letterSpacing: -0.6, color: colors.ink },
  muscles: { marginTop: 14, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  mChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: "#F2F2F2" },
  mPrimary: { backgroundColor: colors.setNext },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotSoft: { backgroundColor: colors.red, opacity: 0.45 },
  mText: { fontFamily: font, fontSize: 13, fontWeight: "600", color: colors.ink },
  mTextSoft: { fontFamily: font, fontSize: 13, color: colors.muted },
  legend: { marginTop: 8, fontFamily: font, fontSize: 12, color: colors.faint },
  howHead: { marginTop: 18, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 14 },
  howTitle: { fontFamily: font, fontSize: 11, letterSpacing: 1.2, color: colors.faint, fontWeight: "700" },
  howToggle: { fontFamily: font, fontSize: 20, color: colors.ink },
  step: { flexDirection: "row", gap: 12, marginTop: 12, alignItems: "flex-start" },
  stepN: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.lime, alignItems: "center", justifyContent: "center" },
  stepNText: { fontFamily: font, fontSize: 12, fontWeight: "900", color: "#0E0E0E" },
  stepText: { flex: 1, fontFamily: font, fontSize: 15, lineHeight: 22, color: colors.ink },
});
