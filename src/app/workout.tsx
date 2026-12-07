import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CountUp, Rise } from "../components/motion";
import { CatLogo, Kicker } from "../components/cat-logo";
import { Shell } from "../components/shell";
import { colors, font } from "../theme";

const initial = [
  { n: "1", prev: "60 × 10", kg: "60", reps: "10", done: true },
  { n: "2", prev: "60 × 10", kg: "60", reps: "10", done: true },
  { n: "3", prev: "60 × 10", kg: "60", reps: "10", done: false },
];

// Relative widths of the set table columns: set, previous, kg, reps, done.
const COLS = [0.6, 1.5, 0.9, 0.9, 0.8];

export default function Workout() {
  const [sets, setSets] = useState(initial);
  const [resting, setResting] = useState(false);
  const REST = 90;
  const [left, setLeft] = useState(REST);
  useEffect(() => {
    if (!resting) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [resting]);
  useEffect(() => {
    if (left > 0) return;
    setResting(false);
    setLeft(REST);
  }, [left]);
  const clock = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const doneSets = sets.filter((s) => s.done).length;
  return (
    <Shell>
      <ScrollView>
        <View style={styles.top} dataSet={{ only: "desk" }}>
          <Kicker size={20} style={styles.overview}>Workout session</Kicker>
          <View style={styles.topRight}>
            <Text style={styles.date}>Monday, June 16</Text>
            <View style={styles.pill}>
              <Text style={styles.pillText}>🔥 3-week streak</Text>
            </View>
          </View>
        </View>
        <View style={styles.body} dataSet={{ pad: "page" }}>
          <Rise style={styles.head}>
            <View style={{ flexShrink: 1 }}>
              <View style={styles.liveRow}>
                <View style={styles.liveDot} dataSet={{ anim: "pulse" }} />
                <Kicker style={styles.progress}>WORKOUT IN PROGRESS</Kicker>
              </View>
              <Text style={styles.h1} dataSet={{ h1: "" }}>
                Upper body A
              </Text>
              <Text style={styles.meta}>MON, JUN 16 / 6 exercises</Text>
            </View>
            <Pressable style={styles.finish} accessibilityRole="button">
              <Text style={styles.finishText}>Finish workout</Text>
            </Pressable>
          </Rise>

          <View style={styles.metrics} dataSet={{ wrap: "" }}>
            <Rise delay={80} style={styles.metric}>
              <Text style={styles.metricK}>DURATION</Text>
              <Text style={styles.metricV}>18:42</Text>
            </Rise>
            <Rise delay={140} style={styles.metric}>
              <Text style={styles.metricK}>VOLUME</Text>
              <CountUp value={1200 + (doneSets - 2) * 600} format={(n) => `${Math.round(n).toLocaleString("en-US")} kg`} style={styles.metricV} />
            </Rise>
            <Rise delay={200} style={styles.metric}>
              <Text style={styles.metricK}>SETS</Text>
              <Text style={styles.metricV}>{doneSets} / 18</Text>
            </Rise>
            <Rise delay={260} style={styles.rest}>
              <Text style={styles.restK}>REST TIMER</Text>
              <Text style={styles.restV}>{clock}</Text>
              <View style={styles.restTrack}>
                <View style={[styles.restBar, { width: `${(left / REST) * 100}%` }]} />
              </View>
              <Text style={styles.restN}>{resting ? "Resting. Breathe." : "Ready for your next set?"}</Text>
              <Pressable
                style={styles.start}
                onPress={() => {
                  setResting((v) => !v);
                  setLeft(REST);
                }}
                accessibilityRole="button"
              >
                <Text style={styles.startText}>{resting ? "Stop timer" : "Start timer"}</Text>
              </Pressable>
            </Rise>
          </View>

          <Rise delay={320} style={styles.exercise}>
            <View style={styles.exHead}>
              <View style={styles.badge}>
                <CatLogo size={30} variant="light" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.exName}>Barbell bench press</Text>
                <Text style={styles.exSub}>Chest · 3 sets × 8–10 reps</Text>
                <Link href={{ pathname: "/exercises", params: { id: "bench-press-barbell" } }} style={styles.demoLink}>
                  See it on the chalkboard →
                </Link>
              </View>
              <Text style={styles.more}>•••</Text>
            </View>
            <View style={styles.setHead}>
              {["SET", "PREVIOUS", "KG", "REPS", "DONE"].map((h, c) => (
                <Text key={h} style={[styles.setHeadText, { flex: COLS[c] }, c === 4 && { textAlign: "right" }]}>
                  {h}
                </Text>
              ))}
            </View>
            {sets.map((set, i) => (
              <View key={set.n} style={[styles.setRow, set.done ? styles.setDone : styles.setNext]} dataSet={{ anim: "rise" }}>
                <Text style={[styles.cell, { flex: COLS[0] }]}>{set.n}</Text>
                <Text style={[styles.cell, { flex: COLS[1] }]}>{set.prev}</Text>
                <Text style={[styles.cell, { flex: COLS[2] }]}>{set.kg}</Text>
                <Text style={[styles.cell, { flex: COLS[3] }]}>{set.reps}</Text>
                <View style={{ flex: COLS[4], alignItems: "flex-end" }}>
                  <Pressable
                    onPress={() => setSets((rows) => rows.map((row, idx) => (idx === i ? { ...row, done: !row.done } : row)))}
                    style={[styles.check, set.done ? styles.checkOn : styles.checkOff]}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: set.done }}
                    accessibilityLabel={`Set ${set.n} done`}
                  >
                    <Text style={[styles.checkMark, set.done && { color: "#0E0E0E" }]} dataSet={set.done ? { anim: "pop" } : undefined}>
                      {set.done ? "✓" : "+"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
            <Pressable onPress={() => setSets((rows) => [...rows, { n: String(rows.length + 1), prev: "—", kg: "60", reps: "10", done: false }])} accessibilityRole="button">
              <Text style={styles.add}>+  Add set</Text>
            </Pressable>
          </Rise>

          <View style={styles.lower} dataSet={{ stack: "" }}>
            <Rise delay={380} style={styles.upNext}>
              <Kicker on="dark" style={styles.nextK}>UP NEXT</Kicker>
              <Text style={styles.nextName}>Incline dumbbell press</Text>
              <Text style={styles.nextSub}>3 sets · 10–12 reps</Text>
              <Text style={styles.nextLink}>Next exercise  →</Text>
            </Rise>
            <Rise delay={440} style={styles.one}>
              <Kicker on="red" size={22} style={styles.oneTitle}>One set at a time.</Kicker>
              <Text style={styles.oneBody}>Log your weight and reps, then mark each set complete. Rest. Repeat.</Text>
            </Rise>
          </View>
          <View style={styles.footer}>
            <Text style={styles.footerL}>6 exercises · 45–55 min planned</Text>
            <Text style={styles.footerR}>Keep the momentum going.</Text>
          </View>
        </View>
      </ScrollView>
    </Shell>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 36, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
  overview: { fontFamily: font, fontSize: 15, fontWeight: "700", color: colors.ink },
  topRight: { flexDirection: "row", alignItems: "center", gap: 14 },
  date: { fontFamily: font, color: colors.muted, fontSize: 14 },
  pill: { backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  pillText: { fontFamily: font, fontSize: 13, color: "#fff", fontWeight: "700" },
  body: { paddingHorizontal: 36, paddingTop: 26, paddingBottom: 40 },
  head: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 14 },
  liveRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.lime },
  progress: { fontFamily: font, color: colors.red, fontSize: 11, letterSpacing: 1.4, fontWeight: "800" },
  h1: { marginTop: 8, fontFamily: font, fontSize: 44, lineHeight: 48, fontWeight: "900", letterSpacing: -1.6, color: colors.ink },
  meta: { marginTop: 8, fontFamily: font, color: colors.muted, fontSize: 14 },
  finish: { backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 12 },
  finishText: { fontFamily: font, color: "#fff", fontWeight: "800", fontSize: 14 },
  metrics: { marginTop: 22, flexDirection: "row", gap: 12, alignItems: "stretch" },
  metric: { backgroundColor: colors.card, borderRadius: 20, padding: 16, minWidth: 130, justifyContent: "center" },
  metricK: { fontFamily: font, fontSize: 11, letterSpacing: 0.8, color: colors.faint, fontWeight: "800" },
  metricV: { marginTop: 8, fontFamily: font, fontSize: 26, fontWeight: "900", color: colors.ink, letterSpacing: -0.6 },
  rest: { marginLeft: "auto", backgroundColor: colors.dark, borderRadius: 20, padding: 16, minWidth: 220 },
  restK: { fontFamily: font, color: "#BDBDBD", fontSize: 11, letterSpacing: 0.8, fontWeight: "800" },
  restV: { marginTop: 4, fontFamily: font, color: colors.lime, fontSize: 34, fontWeight: "900", letterSpacing: -0.5, fontVariant: ["tabular-nums"] },
  restTrack: { marginTop: 6, height: 4, borderRadius: 99, backgroundColor: "#2B2B2B", overflow: "hidden" },
  restBar: { height: 4, borderRadius: 99, backgroundColor: colors.lime },
  restN: { fontFamily: font, color: "#BDBDBD", fontSize: 13, marginTop: 8 },
  start: { marginTop: 12, alignSelf: "flex-start", backgroundColor: colors.lime, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 },
  startText: { fontFamily: font, fontWeight: "800", color: "#0E0E0E", fontSize: 13 },
  exercise: { marginTop: 16, backgroundColor: "#fff", borderRadius: 24, padding: 18 },
  exHead: { flexDirection: "row", gap: 12, alignItems: "center" },
  badge: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center" },
  exName: { fontFamily: font, fontSize: 18, fontWeight: "800", color: colors.ink },
  exSub: { fontFamily: font, color: colors.muted, marginTop: 2 },
  more: { fontFamily: font, color: colors.faint, fontSize: 18, letterSpacing: 1 },
  setHead: { marginTop: 16, flexDirection: "row", paddingHorizontal: 12 },
  setHeadText: { fontFamily: font, fontSize: 11, letterSpacing: 0.8, color: colors.faint, fontWeight: "800" },
  setRow: { marginTop: 8, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, flexDirection: "row", alignItems: "center" },
  setDone: { backgroundColor: colors.setDone },
  setNext: { backgroundColor: colors.setNext },
  cell: { fontFamily: font, color: colors.ink, fontWeight: "600" },
  check: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  checkOn: { backgroundColor: colors.lime },
  checkOff: { backgroundColor: colors.ink },
  checkMark: { color: "#fff", fontWeight: "900" },
  add: { marginTop: 14, fontFamily: font, color: colors.red, fontWeight: "800" },
  lower: { marginTop: 14, flexDirection: "row", gap: 14 },
  upNext: { flex: 1, backgroundColor: colors.ink, borderRadius: 20, padding: 18 },
  nextK: { fontFamily: font, fontSize: 11, letterSpacing: 1, color: colors.lime, fontWeight: "800" },
  nextName: { marginTop: 8, fontFamily: font, fontSize: 18, fontWeight: "800", color: "#fff" },
  nextSub: { marginTop: 4, fontFamily: font, color: "#BDBDBD" },
  demoLink: { marginTop: 4, fontFamily: font, fontSize: 13, color: colors.red, fontWeight: "700" },
  nextLink: { marginTop: 14, fontFamily: font, color: colors.lime, fontWeight: "800" },
  one: { flex: 1, backgroundColor: colors.lime, borderRadius: 20, padding: 18 },
  oneTitle: { fontFamily: font, fontSize: 18, fontWeight: "900", color: "#0E0E0E" },
  oneBody: { marginTop: 8, fontFamily: font, color: "#0E0E0E", lineHeight: 20 },
  footer: { marginTop: 16, flexDirection: "row", flexWrap: "wrap", gap: 6, justifyContent: "space-between" },
  footerL: { fontFamily: font, color: colors.muted, fontSize: 13 },
  footerR: { fontFamily: font, color: colors.muted, fontSize: 13 },
});
