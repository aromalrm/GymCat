import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ExerciseViewer } from "../components/exercise-viewer";
import { ParticleNumber } from "../components/particle-number";
import { exerciseById } from "../data/exercises";
import { Shell } from "../components/shell";
import { usePrefs } from "../lib/prefs";
import { colors, font } from "../theme";

type Planned = { id: number; day: number; name: string; count: number };

const templates = [
  { name: "Back N Chest", count: 7 },
  { name: "Lower body", count: 6 },
  { name: "Arms & shoulders", count: 5 },
  { name: "Full body", count: 8 },
  { name: "Core & conditioning", count: 4 },
];
const dayNames = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const TODAY = 0;
const firstUp = exerciseById("bench-press-barbell")!;

const days = [
  { label: "M", n: "16", on: true },
  { label: "T", n: "17" },
  { label: "W", n: "18" },
  { label: "T", n: "19" },
  { label: "F", n: "20" },
  { label: "S", n: "21" },
  { label: "S", n: "22" },
];

export default function Today() {
  const { account } = usePrefs();
  const first = account?.name.trim().split(/\s+/)[0];
  return (
    <Shell>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.top}>
          <Text style={styles.overview}>Overview</Text>
          <View style={styles.topRight}>
            <Text style={styles.date}>Monday, June 16</Text>
            <View style={styles.streakPill}>
              <Text style={styles.streakText}>3-week streak</Text>
            </View>
          </View>
        </View>

        <Text style={styles.eyebrow}>MONDAY, JUNE 16</Text>
        <Text style={styles.h1}>{first ? `Let’s go, ${first}.` : "Build your stronger self."}</Text>
        <Text style={styles.lede}>Your plan is ready. Make today count.</Text>

        <View style={styles.heroRow}>
          <View style={styles.dark}>
            <Text style={styles.limeLabel}>YOUR NEXT WORKOUT</Text>
            <Text style={styles.darkTitle}>Upper body A</Text>
            <Text style={styles.darkSub}>Build strength, one rep at a time.</Text>
            <Text style={styles.darkMeta}>6 exercises  ·  45–55 min</Text>
            <Link href="/workout" asChild>
              <Pressable style={styles.cta}>
                <Text style={styles.ctaText}>Start workout</Text>
                <Text style={styles.ctaArrow}>→</Text>
              </Pressable>
            </Link>
            <View style={styles.preview}>
              <View style={styles.previewHead}>
                <Text style={styles.previewK}>FIRST UP</Text>
                <Link href={{ pathname: "/exercises", params: { id: firstUp.id } }} style={styles.previewLink}>
                  {firstUp.name} · How to →
                </Link>
              </View>
              <ExerciseViewer exercise={firstUp} height={300} />
            </View>
          </View>
          <LiveSchedule />
        </View>

        <Text style={styles.section}>Your training at a glance</Text>
        <View style={styles.stats}>
          <Stat kicker="WORKOUTS THIS WEEK" value="2" />
          <Stat kicker="TIME WELL SPENT" value="1h 42m" />
          <Stat kicker="CURRENT STREAK" value="3 weeks" />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerStrong}>Progress over perfection.</Text>
          <Text style={styles.footerSoft}>Every workout is a step forward.</Text>
        </View>
      </ScrollView>
    </Shell>
  );
}

function LiveSchedule() {
  const [plan, setPlan] = useState<Planned[]>([
    { id: 1, day: 0, name: "Upper body A", count: 6 },
    { id: 2, day: 2, name: "Lower body", count: 6 },
    { id: 3, day: 4, name: "Back N Chest", count: 7 },
    { id: 4, day: 5, name: "Full body", count: 8 },
  ]);
  const [done, setDone] = useState<number[]>([]);
  const n = plan.length;
  const left = n - done.filter((id) => plan.some((p) => p.id === id)).length;

  const add = () => {
    const used = new Set(plan.map((p) => p.day));
    const day = [1, 3, 6, 2, 4, 5, 0].find((d) => !used.has(d));
    if (day === undefined) return;
    const t = templates[(plan.length + day) % templates.length];
    setPlan((p) => [...p, { id: Date.now(), day, ...t }].sort((a, b) => a.day - b.day));
  };
  const remove = (id: number) => setPlan((p) => p.filter((x) => x.id !== id));
  const toggle = (id: number) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  return (
    <View style={[styles.card, styles.live]}>
      <View style={styles.liveHead}>
        <View style={styles.liveTag}>
          <View style={styles.liveDot} />
          <Text style={styles.liveTagText}>LIVE SCHEDULE</Text>
        </View>
        <Pressable onPress={add} disabled={n >= 7} style={[styles.addBtn, n >= 7 && { opacity: 0.4 }]} accessibilityRole="button" accessibilityLabel="Add a workout to this week">
          <Text style={styles.addText}>+</Text>
        </Pressable>
      </View>
      <View style={styles.countRow}>
        <ParticleNumber value={String(n)} size={120} />
        <View style={{ flex: 1 }}>
          <Text style={styles.countWord}>{n === 1 ? "WORKOUT" : "WORKOUTS"}</Text>
          <Text style={styles.countSub}>
            {n - left} of {n} done this week. {left === 0 ? "Week complete." : `${left} to go.`}
          </Text>
        </View>
      </View>
      <View style={styles.week}>
        {days.map((day, i) => {
          const has = plan.some((p) => p.day === i);
          return (
            <View key={i} style={styles.day}>
              <Text style={styles.dayLabel}>{day.label}</Text>
              <View style={[styles.dayNum, i === TODAY && styles.dayOn]}>
                <Text style={[styles.dayNumText, i === TODAY && styles.dayOnText]}>{day.n}</Text>
              </View>
              <View style={[styles.planDot, has && styles.planDotOn]} />
            </View>
          );
        })}
      </View>
      <View style={styles.planList}>
        {plan.map((p) => {
          const isDone = done.includes(p.id);
          return (
            <View key={p.id} style={styles.planRow}>
              <Pressable onPress={() => toggle(p.id)} style={[styles.check, isDone && styles.checkOn]} accessibilityRole="checkbox" accessibilityState={{ checked: isDone }} accessibilityLabel={`Mark ${p.name} done`}>
                {isDone && <Text style={styles.checkMark}>✓</Text>}
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={styles.planDay}>{dayNames[p.day]}{p.day === TODAY ? " · TODAY" : ""}</Text>
                <Text style={[styles.planName, isDone && styles.planNameDone]}>{p.name}</Text>
                <Text style={styles.planMeta}>{p.count} exercises</Text>
              </View>
              <Pressable onPress={() => remove(p.id)} style={styles.minus} accessibilityRole="button" accessibilityLabel={`Remove ${p.name}`}>
                <Text style={styles.minusText}>−</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function Stat({ kicker, value }: { kicker: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statKicker}>{kicker}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 36, paddingTop: 22, paddingBottom: 40 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", marginHorizontal: -36, paddingHorizontal: 36, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
  overview: { fontFamily: font, fontSize: 15, fontWeight: "600", color: colors.ink },
  topRight: { flexDirection: "row", alignItems: "center", gap: 14 },
  date: { fontFamily: font, color: colors.muted, fontSize: 14 },
  streakPill: { backgroundColor: colors.sidebar, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  streakText: { fontFamily: font, fontSize: 13, color: colors.ink, fontWeight: "500" },
  eyebrow: { marginTop: 28, fontFamily: font, fontSize: 11, letterSpacing: 1.2, color: colors.faint, fontWeight: "600" },
  h1: { marginTop: 8, fontFamily: font, fontSize: 40, fontWeight: "700", letterSpacing: -1.1, color: colors.ink },
  lede: { marginTop: 8, fontFamily: font, fontSize: 16, color: colors.muted },
  heroRow: { marginTop: 22, flexDirection: "row", gap: 16, alignItems: "stretch" },
  dark: { flex: 1.35, backgroundColor: colors.dark, borderRadius: 22, padding: 26 },
  limeLabel: { fontFamily: font, color: colors.lime, fontSize: 11, letterSpacing: 1.2, fontWeight: "700" },
  darkTitle: { marginTop: 14, fontFamily: font, color: "#fff", fontSize: 36, fontWeight: "700", letterSpacing: -0.8 },
  darkSub: { marginTop: 8, fontFamily: font, color: "#C9CDC4", fontSize: 16 },
  darkMeta: { marginTop: 18, fontFamily: font, color: "#A7ACA3", fontSize: 14 },
  cta: { marginTop: 22, backgroundColor: colors.lime, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ctaText: { fontFamily: font, fontSize: 15, fontWeight: "600", color: colors.ink },
  ctaArrow: { fontFamily: font, fontSize: 18, color: colors.ink },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 18 },
  cardTitle: { fontFamily: font, fontSize: 16, fontWeight: "600", color: colors.ink, marginBottom: 14 },
  week: { flexDirection: "row", justifyContent: "space-between" },
  day: { alignItems: "center", gap: 8 },
  dayLabel: { fontFamily: font, fontSize: 12, color: colors.faint },
  dayNum: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: "#F3F1EA" },
  dayOn: { backgroundColor: colors.ink },
  dayNumText: { fontFamily: font, fontSize: 13, color: colors.ink, fontWeight: "600" },
  dayOnText: { color: "#fff" },
  live: { flex: 1 },
  preview: { flex: 1, marginTop: 22, minHeight: 300, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)", paddingTop: 16 },
  previewHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  previewK: { fontFamily: font, color: "#8C9088", fontSize: 11, letterSpacing: 1.2, fontWeight: "700" },
  previewLink: { fontFamily: font, color: "#C9CDC4", fontSize: 13, fontWeight: "500" },
  liveHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  liveTag: { flexDirection: "row", alignItems: "center", gap: 6 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.greenLabel },
  liveTagText: { fontFamily: font, fontSize: 11, letterSpacing: 1.2, color: colors.greenLabel, fontWeight: "700" },
  addBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#F1F0EA", alignItems: "center", justifyContent: "center" },
  addText: { fontFamily: font, fontSize: 20, color: colors.ink, marginTop: -2 },
  countRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4, marginBottom: 10 },
  countWord: { fontFamily: font, fontSize: 30, fontWeight: "800", letterSpacing: -0.6, color: colors.ink },
  countSub: { marginTop: 4, fontFamily: font, fontSize: 14, color: colors.muted },
  planDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "transparent" },
  planDotOn: { backgroundColor: colors.red },
  planList: { marginTop: 14, gap: 8 },
  planRow: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#F7F6F2", borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12 },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: colors.faint, alignItems: "center", justifyContent: "center" },
  checkOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  checkMark: { color: "#fff", fontSize: 12, fontWeight: "700" },
  planDay: { fontFamily: font, fontSize: 10, letterSpacing: 0.8, color: colors.faint, fontWeight: "700" },
  planName: { marginTop: 2, fontFamily: font, fontSize: 15, fontWeight: "700", color: colors.ink },
  planNameDone: { textDecorationLine: "line-through", color: colors.muted },
  planMeta: { marginTop: 1, fontFamily: font, fontSize: 12, color: colors.muted },
  minus: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" },
  minusText: { fontFamily: font, fontSize: 16, color: colors.muted },
  section: { marginTop: 28, fontFamily: font, fontSize: 18, fontWeight: "600", color: colors.ink },
  stats: { marginTop: 12, flexDirection: "row", gap: 14 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 18, padding: 18, minHeight: 110, justifyContent: "space-between" },
  statKicker: { fontFamily: font, fontSize: 11, letterSpacing: 0.8, color: colors.faint, fontWeight: "600" },
  statValue: { fontFamily: font, fontSize: 28, fontWeight: "700", letterSpacing: -0.6, color: colors.ink },
  footer: { marginTop: 16, backgroundColor: "#F1F0EA", borderRadius: 16, paddingVertical: 16, paddingHorizontal: 18, flexDirection: "row", justifyContent: "space-between" },
  footerStrong: { fontFamily: font, fontSize: 14, fontWeight: "600", color: colors.ink },
  footerSoft: { fontFamily: font, fontSize: 14, color: colors.muted },
});
