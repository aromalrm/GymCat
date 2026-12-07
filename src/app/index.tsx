import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ExerciseViewer } from "../components/exercise-viewer";
import { ParticleNumber } from "../components/particle-number";
import { exerciseById } from "../data/exercises";
import { CatLogo, Kicker } from "../components/cat-logo";
import { Shell } from "../components/shell";
import { usePrefs } from "../lib/prefs";
import { CountUp, Rise, delay } from "../components/motion";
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
      <ScrollView>
        <View style={styles.top} dataSet={{ only: "desk" }}>
          <Kicker size={20} style={styles.overview}>Overview</Kicker>
          <View style={styles.topRight}>
            <Text style={styles.date}>Monday, June 16</Text>
            <View style={styles.streakPill}>
              <Text style={styles.streakText}>🔥 3-week streak</Text>
            </View>
          </View>
        </View>
        <View style={styles.page} dataSet={{ pad: "page" }}>
          <Rise>
            <Kicker style={styles.eyebrow}>MONDAY, JUNE 16</Kicker>
            <Text style={styles.h1} dataSet={{ h1: "" }}>
              {first ? `Let’s go, ${first}.` : "Build your stronger self."}
            </Text>
            <Text style={styles.lede}>Your plan is ready. Make today count.</Text>
          </Rise>

          <View style={styles.heroRow} dataSet={{ stack: "" }}>
            <Rise delay={90} style={styles.dark}>
              <View style={styles.darkTop}>
                <Kicker on="dark" style={styles.limeLabel}>YOUR NEXT WORKOUT</Kicker>
                <View style={styles.todayTag}>
                  <Text style={styles.todayTagText}>TODAY</Text>
                </View>
              </View>
              <Text style={styles.darkTitle}>Upper body A</Text>
              <Text style={styles.darkSub}>Build strength, one rep at a time.</Text>
              <View style={styles.metaRow}>
                {["6 exercises", "45–55 min", "18 sets"].map((m) => (
                  <View key={m} style={styles.metaChip}>
                    <Text style={styles.metaText}>{m}</Text>
                  </View>
                ))}
              </View>
              <Link href="/workout" asChild>
                <Pressable style={styles.cta}>
                  <View style={styles.ctaShine} dataSet={{ anim: "shine" }} pointerEvents="none" />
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
            </Rise>
            <Rise delay={180} style={styles.liveWrap}>
              <LiveSchedule />
            </Rise>
          </View>

          <Rise delay={260}>
            <Kicker size={22} style={styles.section}>Your training at a glance</Kicker>
          </Rise>
          <View style={styles.stats} dataSet={{ wrap: "" }}>
            <Rise delay={300} style={[styles.stat, styles.statBlack]}>
              <Text style={[styles.statKicker, { color: colors.lime }]}>WORKOUTS THIS WEEK</Text>
              <CountUp value={2} delay={350} style={[styles.statValue, { color: "#fff" }]} />
            </Rise>
            <Rise delay={360} style={[styles.stat, styles.statRed]}>
              <Text style={[styles.statKicker, { color: "#0E0E0E" }]}>TIME WELL SPENT</Text>
              <CountUp value={102} delay={410} format={(n) => `${Math.floor(n / 60)}h ${String(Math.round(n % 60)).padStart(2, "0")}m`} style={[styles.statValue, { color: "#0E0E0E" }]} />
            </Rise>
            <Rise delay={420} style={styles.stat}>
              <Text style={styles.statKicker}>CURRENT STREAK</Text>
              <CountUp value={3} delay={470} format={(n) => `${Math.round(n)} weeks`} style={styles.statValue} />
            </Rise>
          </View>

          <Rise delay={480} style={styles.goalCard}>
            <View style={styles.goalHead}>
              <Kicker size={18} style={styles.goalTitle}>Weekly goal</Kicker>
              <Text style={styles.goalNum}>2 / 3 workouts</Text>
            </View>
            <View style={styles.goalTrack}>
              <View style={[styles.goalBar, delay(600)]} dataSet={{ anim: "grow-x" }} />
            </View>
            <Text style={styles.goalNote}>One more session locks in week four of your streak.</Text>
          </Rise>

          <Rise delay={540} style={styles.footer}>
            <CatLogo size={44} variant="light" />
            <View style={{ flex: 1 }}>
              <Text style={styles.footerStrong}>Progress over perfection.</Text>
              <Text style={styles.footerSoft}>Every workout is a step forward.</Text>
            </View>
          </Rise>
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
          <View style={styles.liveDot} dataSet={{ anim: "pulse" }} />
          <Text style={styles.liveTagText}>LIVE SCHEDULE</Text>
        </View>
        <Pressable onPress={add} disabled={n >= 7} style={[styles.addBtn, n >= 7 && { opacity: 0.4 }]} accessibilityRole="button" accessibilityLabel="Add a workout to this week">
          <Text style={styles.addText}>+</Text>
        </Pressable>
      </View>
      <View style={styles.countRow}>
        <ParticleNumber value={String(n)} size={120} color="#0E0E0E" />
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
            <View key={p.id} style={styles.planRow} dataSet={{ anim: "rise" }}>
              <Pressable onPress={() => toggle(p.id)} style={[styles.check, isDone && styles.checkOn]} accessibilityRole="checkbox" accessibilityState={{ checked: isDone }} accessibilityLabel={`Mark ${p.name} done`}>
                {isDone && (
                  <Text style={styles.checkMark} dataSet={{ anim: "pop" }}>
                    ✓
                  </Text>
                )}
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

const styles = StyleSheet.create({
  page: { paddingHorizontal: 36, paddingTop: 6, paddingBottom: 40 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 36, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
  overview: { fontFamily: font, fontSize: 15, fontWeight: "700", color: colors.ink },
  topRight: { flexDirection: "row", alignItems: "center", gap: 14 },
  date: { fontFamily: font, color: colors.muted, fontSize: 14 },
  streakPill: { backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  streakText: { fontFamily: font, fontSize: 13, color: "#fff", fontWeight: "700" },
  eyebrow: { marginTop: 24, fontFamily: font, fontSize: 11, letterSpacing: 1.4, color: colors.red, fontWeight: "800" },
  h1: { marginTop: 8, fontFamily: font, fontSize: 44, lineHeight: 48, fontWeight: "900", letterSpacing: -1.6, color: colors.ink },
  lede: { marginTop: 8, fontFamily: font, fontSize: 16, color: colors.muted },
  heroRow: { marginTop: 22, flexDirection: "row", gap: 16, alignItems: "stretch" },
  dark: { flex: 1.35, backgroundColor: colors.dark, borderRadius: 26, padding: 24, overflow: "hidden" },
  darkTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  limeLabel: { fontFamily: font, color: colors.lime, fontSize: 11, letterSpacing: 1.4, fontWeight: "800" },
  todayTag: { backgroundColor: "#262626", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  todayTagText: { fontFamily: font, color: "#fff", fontSize: 10, letterSpacing: 1, fontWeight: "800" },
  darkTitle: { marginTop: 14, fontFamily: font, color: "#fff", fontSize: 38, lineHeight: 42, fontWeight: "900", letterSpacing: -1.2 },
  darkSub: { marginTop: 8, fontFamily: font, color: "#BDBDBD", fontSize: 16 },
  metaRow: { marginTop: 16, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  metaChip: { borderWidth: 1, borderColor: "#333", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  metaText: { fontFamily: font, color: "#E6E6E6", fontSize: 13, fontWeight: "600" },
  cta: { marginTop: 20, backgroundColor: colors.lime, borderRadius: 999, paddingVertical: 15, paddingHorizontal: 22, flexDirection: "row", justifyContent: "space-between", alignItems: "center", overflow: "hidden" },
  ctaShine: { position: "absolute", top: 0, bottom: 0, left: 0, width: "16%", backgroundColor: "rgba(255,255,255,0.22)" },
  ctaText: { fontFamily: font, fontSize: 16, fontWeight: "800", color: "#0E0E0E" },
  ctaArrow: { fontFamily: font, fontSize: 20, fontWeight: "800", color: "#0E0E0E" },
  card: { backgroundColor: colors.card, borderRadius: 26, padding: 18 },
  week: { flexDirection: "row", justifyContent: "space-between" },
  day: { alignItems: "center", gap: 8 },
  dayLabel: { fontFamily: font, fontSize: 12, color: colors.faint, fontWeight: "600" },
  dayNum: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: "#F2F2F2" },
  dayOn: { backgroundColor: colors.lime },
  dayNumText: { fontFamily: font, fontSize: 13, color: colors.ink, fontWeight: "700" },
  dayOnText: { color: "#0E0E0E", fontWeight: "900" },
  liveWrap: { flex: 1 },
  live: { flex: 1 },
  preview: { flex: 1, marginTop: 22, minHeight: 300, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)", paddingTop: 16 },
  previewHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 8 },
  previewK: { fontFamily: font, color: "#8A8A8A", fontSize: 11, letterSpacing: 1.2, fontWeight: "800" },
  previewLink: { fontFamily: font, color: "#E6E6E6", fontSize: 13, fontWeight: "600" },
  liveHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  liveTag: { flexDirection: "row", alignItems: "center", gap: 8 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.lime },
  liveTagText: { fontFamily: font, fontSize: 11, letterSpacing: 1.2, color: colors.red, fontWeight: "800" },
  addBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center" },
  addText: { fontFamily: font, fontSize: 20, color: "#fff", marginTop: -2 },
  countRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4, marginBottom: 10 },
  countWord: { fontFamily: font, fontSize: 30, fontWeight: "900", letterSpacing: -0.8, color: colors.ink },
  countSub: { marginTop: 4, fontFamily: font, fontSize: 14, color: colors.muted },
  planDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "transparent" },
  planDotOn: { backgroundColor: colors.red },
  planList: { marginTop: 14, gap: 8 },
  planRow: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#F5F5F5", borderRadius: 16, paddingVertical: 10, paddingHorizontal: 12 },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: colors.faint, alignItems: "center", justifyContent: "center" },
  checkOn: { backgroundColor: colors.lime, borderColor: colors.lime },
  checkMark: { color: "#0E0E0E", fontSize: 12, fontWeight: "900" },
  planDay: { fontFamily: font, fontSize: 10, letterSpacing: 0.8, color: colors.faint, fontWeight: "800" },
  planName: { marginTop: 2, fontFamily: font, fontSize: 15, fontWeight: "800", color: colors.ink },
  planNameDone: { textDecorationLine: "line-through", color: colors.muted },
  planMeta: { marginTop: 1, fontFamily: font, fontSize: 12, color: colors.muted },
  minus: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" },
  minusText: { fontFamily: font, fontSize: 16, color: colors.muted },
  section: { marginTop: 30, fontFamily: font, fontSize: 20, fontWeight: "900", letterSpacing: -0.4, color: colors.ink },
  stats: { marginTop: 12, flexDirection: "row", gap: 14 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 22, padding: 18, minHeight: 116, justifyContent: "space-between" },
  statBlack: { backgroundColor: colors.ink },
  statRed: { backgroundColor: colors.lime },
  statKicker: { fontFamily: font, fontSize: 11, letterSpacing: 0.8, color: colors.faint, fontWeight: "800" },
  statValue: { marginTop: 10, fontFamily: font, fontSize: 32, fontWeight: "900", letterSpacing: -1, color: colors.ink },
  goalCard: { marginTop: 14, backgroundColor: colors.card, borderRadius: 22, padding: 18 },
  goalHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  goalTitle: { fontFamily: font, fontSize: 16, fontWeight: "800", color: colors.ink },
  goalNum: { fontFamily: font, fontSize: 14, fontWeight: "700", color: colors.red },
  goalTrack: { marginTop: 12, height: 10, borderRadius: 99, backgroundColor: "#EDEDED", overflow: "hidden" },
  goalBar: { width: "66%", height: 10, borderRadius: 99, backgroundColor: colors.lime },
  goalNote: { marginTop: 10, fontFamily: font, fontSize: 13, color: colors.muted },
  footer: { marginTop: 14, backgroundColor: colors.ink, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 14 },
  footerStrong: { fontFamily: font, fontSize: 15, fontWeight: "800", color: "#fff" },
  footerSoft: { marginTop: 3, fontFamily: font, fontSize: 14, color: colors.lime, fontWeight: "600" },
});
