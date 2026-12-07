import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { FoodParticles } from "../components/food-particles";
import { CountUp, Rise, delay } from "../components/motion";
import { Kicker } from "../components/cat-logo";
import { Shell } from "../components/shell";
import type { FoodShape } from "../three/food-cloud";
import { colors, font } from "../theme";

type Meal = { id: number; name: string; kcal: number; shape: FoodShape; time: string };
type Day = { key: string; short: string; date: string; burned: number; meals: Meal[] };

const GOAL = 500;

let nextId = 100;
const m = (name: string, kcal: number, shape: FoodShape, time: string): Meal => ({ id: nextId++, name, kcal, shape, time });

const seed: Day[] = [
  { key: "tue", short: "T", date: "Tue, Jun 10", burned: 2310, meals: [m("Oats & berries", 420, "bowl", "08:10"), m("Chicken rice plate", 690, "plate", "13:00"), m("Protein shake", 280, "shake", "17:30"), m("Salmon & greens", 560, "plate", "20:15")] },
  { key: "wed", short: "W", date: "Wed, Jun 11", burned: 2050, meals: [m("Toast & eggs", 380, "toast", "08:30"), m("Burrito bowl", 740, "bowl", "13:20"), m("Apple", 95, "apple", "16:00"), m("Pasta", 820, "plate", "20:00")] },
  { key: "thu", short: "T", date: "Thu, Jun 12", burned: 2420, meals: [m("Greek yoghurt", 260, "bowl", "07:50"), m("Turkey wrap", 520, "toast", "12:45"), m("Protein shake", 280, "shake", "18:00"), m("Steak plate", 710, "plate", "20:30")] },
  { key: "fri", short: "F", date: "Fri, Jun 13", burned: 1980, meals: [m("Pancakes", 610, "plate", "09:30"), m("Ramen", 880, "bowl", "13:30"), m("Pizza night", 1150, "plate", "20:45")] },
  { key: "sat", short: "S", date: "Sat, Jun 14", burned: 2380, meals: [m("Oats & berries", 420, "bowl", "08:00"), m("Poke bowl", 640, "bowl", "13:00"), m("Apple", 95, "apple", "16:30"), m("Chicken plate", 600, "plate", "19:45")] },
  { key: "sun", short: "S", date: "Sun, Jun 15", burned: 2120, meals: [m("Brunch toast", 520, "toast", "10:30"), m("Smoothie", 340, "shake", "15:00"), m("Roast dinner", 780, "plate", "19:00")] },
  { key: "mon", short: "M", date: "Mon, Jun 16", burned: 1620, meals: [m("Toast & eggs", 380, "toast", "08:15"), m("Protein shake", 280, "shake", "11:00"), m("Chicken rice plate", 690, "plate", "13:10")] },
];

const quick: { name: string; kcal: number; shape: FoodShape }[] = [
  { name: "Protein shake", kcal: 280, shape: "shake" },
  { name: "Apple", kcal: 95, shape: "apple" },
  { name: "Toast", kcal: 260, shape: "toast" },
  { name: "Bowl", kcal: 450, shape: "bowl" },
  { name: "Plate", kcal: 650, shape: "plate" },
];

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const eatenOf = (d: Day) => d.meals.reduce((s, x) => s + x.kcal, 0);
const netOf = (d: Day) => d.burned - eatenOf(d);

export default function Nutrition() {
  const [days, setDays] = useState(seed);
  const [sel, setSel] = useState(days.length - 1);
  const [hover, setHover] = useState<number | null>(null);
  const day = days[sel];
  const [mealId, setMealId] = useState<number | null>(null);
  const meal = day.meals.find((x) => x.id === mealId) ?? day.meals[day.meals.length - 1];

  const total = days.reduce((s, d) => s + netOf(d), 0);
  const max = useMemo(() => Math.max(GOAL, ...days.map((d) => Math.abs(netOf(d)))), [days]);

  const log = (q: (typeof quick)[number]) => {
    const today = days.length - 1;
    const added = { id: nextId++, name: q.name, kcal: q.kcal, shape: q.shape, time: "Now" };
    setDays((ds) => ds.map((d, i) => (i === today ? { ...d, meals: [...d.meals, added] } : d)));
    setSel(today);
    setMealId(added.id);
  };

  const pickDay = (i: number) => {
    setSel(i);
    setMealId(null);
  };

  const shown = hover ?? sel;
  const PLOT = 150;

  return (
    <Shell>
      <ScrollView>
        <View style={styles.top} dataSet={{ only: "desk" }}>
          <Kicker size={20} style={styles.overview}>Nutrition</Kicker>
          <Text style={styles.date}>Last 7 days · Jun 10 – Jun 16</Text>
        </View>
        <View style={styles.page} dataSet={{ pad: "page" }}>
          <Rise>
            <Kicker style={styles.eyebrow}>FUEL THE WORK</Kicker>
            <Text style={styles.h1} dataSet={{ h1: "" }}>
              Calorie balance
            </Text>
            <Text style={styles.lede}>What you ate against what you burned. Aim for a steady {GOAL} kcal deficit.</Text>
          </Rise>

          <View style={styles.cols} dataSet={{ stack: "" }}>
            <Rise delay={90} style={styles.left}>
              <View style={styles.card}>
                <Kicker style={styles.kicker}>CALORIE BALANCE</Kicker>
                <View style={styles.bigRow}>
                  <CountUp value={Math.abs(total)} duration={1100} delay={150} style={styles.big} />
                  <Text style={styles.bigUnit}>kcal</Text>
                </View>
                <Text style={styles.bigSub}>Total {total >= 0 ? "deficit" : "surplus"} over 7 days</Text>

                <View style={styles.chart} accessibilityLabel="Daily calorie balance chart. Bars above the line are a deficit, below are a surplus.">
                  <View style={[styles.goalLine, { top: PLOT - (GOAL / max) * PLOT }]}>
                    <Text style={styles.goalText}>Goal: {GOAL} deficit</Text>
                  </View>
                  <View style={[styles.zero, { top: PLOT }]} />
                  {days.map((d, i) => {
                    const net = netOf(d);
                    const h = Math.max(4, (Math.abs(net) / max) * PLOT);
                    const deficit = net >= 0;
                    const on = i === shown;
                    return (
                      <Pressable
                        key={d.key}
                        style={styles.col}
                        onPress={() => pickDay(i)}
                        onHoverIn={() => setHover(i)}
                        onHoverOut={() => setHover(null)}
                        accessibilityRole="button"
                        accessibilityLabel={`${d.date}: ${fmt(Math.abs(net))} kcal ${deficit ? "deficit" : "surplus"}`}
                      >
                        {on && (
                          <View style={[styles.tip, deficit ? { top: PLOT - h - 24 } : { top: PLOT + h + 6 }]}>
                            <Text style={styles.tipText}>
                              {fmt(Math.abs(net))} {deficit ? "deficit" : "surplus"}
                            </Text>
                          </View>
                        )}
                        <View
                          dataSet={{ anim: deficit ? "grow-y" : "grow-y-top" }}
                          style={[
                            delay(250 + i * 70),
                            styles.bar,
                            { height: h, backgroundColor: deficit ? colors.deficit : colors.surplus, opacity: on ? 1 : 0.55 },
                            deficit ? { top: PLOT - h, borderTopLeftRadius: 4, borderTopRightRadius: 4 } : { top: PLOT, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
                          ]}
                        />
                        <Text style={[styles.colLabel, on && styles.colLabelOn]}>{d.short}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.key}>
                  <View style={[styles.keySw, { backgroundColor: colors.deficit }]} />
                  <Text style={styles.keyText}>Deficit (above)</Text>
                  <View style={[styles.keySw, { backgroundColor: colors.surplus }]} />
                  <Text style={styles.keyText}>Surplus (below)</Text>
                </View>
              </View>

              <View style={[styles.card, { marginTop: 16 }]}>
                <Kicker size={20} style={styles.cardTitle}>Day by day</Kicker>
                {[...days.keys()].reverse().map((i) => {
                  const d = days[i];
                  const net = netOf(d);
                  return (
                    <Pressable key={d.key} onPress={() => pickDay(i)} style={[styles.dayRow, i === sel && styles.dayRowOn]} accessibilityRole="button">
                      <Text style={styles.dayDate}>{d.date}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.dayNet, { color: net >= 0 ? colors.deficit : colors.orange }]}>
                          {fmt(Math.abs(net))} {net >= 0 ? "deficit" : "surplus"}
                          {i === days.length - 1 ? " so far" : ""}
                        </Text>
                        <Text style={styles.dayMeta}>
                          {fmt(eatenOf(d))} eaten · {fmt(d.burned)} burnt
                        </Text>
                      </View>
                      <Text style={styles.chev}>›</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Rise>

            <Rise delay={180} style={styles.right}>
              <View style={styles.dark}>
                <Kicker on="dark" style={styles.darkKicker}>{day.date.toUpperCase()}</Kicker>
                <Text style={styles.darkTitle}>{meal ? meal.name : "Nothing logged"}</Text>
                <Text style={styles.darkSub}>{meal ? `${fmt(meal.kcal)} kcal · ${meal.time}` : "Log a meal below."}</Text>
                <FoodParticles shape={meal?.shape ?? "plate"} height={300} />
                <View style={styles.meals}>
                  {day.meals.map((x) => {
                    const on = meal?.id === x.id;
                    return (
                      <Pressable key={x.id} onPress={() => setMealId(x.id)} style={[styles.meal, on && styles.mealOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
                        <Text style={[styles.mealTime, on && styles.mealTextOn]}>{x.time}</Text>
                        <Text style={[styles.mealName, on && styles.mealTextOn]} numberOfLines={1}>
                          {x.name}
                        </Text>
                        <Text style={[styles.mealKcal, on && styles.mealTextOn]}>{fmt(x.kcal)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.totals}>
                  <Text style={styles.totalsText}>Eaten {fmt(eatenOf(day))}</Text>
                  <Text style={styles.totalsText}>Burnt {fmt(day.burned)}</Text>
                </View>
              </View>

              <View style={[styles.card, { marginTop: 16 }]}>
                <Kicker size={20} style={styles.cardTitle}>Log intake</Kicker>
                <Text style={styles.logSub}>Adds to today, Mon Jun 16.</Text>
                <View style={styles.quick}>
                  {quick.map((q) => (
                    <Pressable key={q.name} onPress={() => log(q)} style={styles.quickBtn} accessibilityRole="button" accessibilityLabel={`Log ${q.name}, ${q.kcal} kcal`}>
                      <Text style={styles.quickName}>+ {q.name}</Text>
                      <Text style={styles.quickKcal}>{q.kcal} kcal</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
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
  date: { fontFamily: font, color: colors.muted, fontSize: 14 },
  eyebrow: { marginTop: 24, fontFamily: font, fontSize: 11, letterSpacing: 1.4, color: colors.red, fontWeight: "800" },
  h1: { marginTop: 8, fontFamily: font, fontSize: 44, lineHeight: 48, fontWeight: "900", letterSpacing: -1.6, color: colors.ink },
  lede: { marginTop: 8, fontFamily: font, fontSize: 16, color: colors.muted },
  cols: { marginTop: 22, flexDirection: "row", gap: 16, alignItems: "flex-start" },
  left: { flex: 1.15 },
  right: { flex: 1 },
  card: { backgroundColor: colors.card, borderRadius: 24, padding: 20 },
  cardTitle: { fontFamily: font, fontSize: 17, fontWeight: "900", color: colors.ink, marginBottom: 10 },
  kicker: { fontFamily: font, fontSize: 11, letterSpacing: 1.2, color: colors.red, fontWeight: "800" },
  bigRow: { flexDirection: "row", alignItems: "flex-end", gap: 6, marginTop: 6 },
  big: { fontFamily: font, fontSize: 52, fontWeight: "900", letterSpacing: -2, color: colors.ink },
  bigUnit: { fontFamily: font, fontSize: 18, fontWeight: "600", color: colors.muted, marginBottom: 10 },
  bigSub: { fontFamily: font, fontSize: 14, color: colors.muted },
  chart: { marginTop: 22, height: 150 * 2 + 24, flexDirection: "row", gap: 2, position: "relative" },
  goalLine: { position: "absolute", left: 0, right: 0, borderTopWidth: 1, borderStyle: "dashed", borderColor: colors.faint },
  goalText: { position: "absolute", right: 0, top: -18, fontFamily: font, fontSize: 11, color: colors.muted },
  zero: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: colors.line },
  col: { flex: 1, height: "100%", alignItems: "center", position: "relative" },
  bar: { position: "absolute", width: 22 },
  colLabel: { position: "absolute", bottom: 0, fontFamily: font, fontSize: 12, color: colors.faint, fontWeight: "600" },
  colLabelOn: { color: colors.ink },
  tip: { position: "absolute", minWidth: 84, alignItems: "center", backgroundColor: colors.ink, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3, zIndex: 2 },
  tipText: { fontFamily: font, fontSize: 11, color: "#fff", fontWeight: "700" },
  key: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  keySw: { width: 10, height: 10, borderRadius: 2, marginLeft: 6 },
  keyText: { fontFamily: font, fontSize: 12, color: colors.muted },
  dayRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 10, paddingHorizontal: 10, borderRadius: 12 },
  dayRowOn: { backgroundColor: colors.navActive },
  dayDate: { width: 92, fontFamily: font, fontSize: 13, fontWeight: "600", color: colors.ink },
  dayNet: { fontFamily: font, fontSize: 14, fontWeight: "700" },
  dayMeta: { marginTop: 2, fontFamily: font, fontSize: 12, color: colors.muted },
  chev: { fontFamily: font, fontSize: 18, color: colors.faint },
  dark: { backgroundColor: colors.dark, borderRadius: 26, padding: 22 },
  darkKicker: { fontFamily: font, fontSize: 11, letterSpacing: 1.2, color: colors.lime, fontWeight: "700" },
  darkTitle: { marginTop: 10, fontFamily: font, fontSize: 30, fontWeight: "900", letterSpacing: -0.6, color: "#fff" },
  darkSub: { marginTop: 4, fontFamily: font, fontSize: 14, color: "#9A9A9A" },
  meals: { gap: 6 },
  meal: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.05)" },
  mealOn: { backgroundColor: colors.lime },
  mealTime: { width: 44, fontFamily: font, fontSize: 12, color: "#8A8A8A" },
  mealName: { flex: 1, fontFamily: font, fontSize: 14, fontWeight: "700", color: "#fff" },
  mealKcal: { fontFamily: font, fontSize: 13, color: "#BDBDBD" },
  mealTextOn: { color: colors.ink },
  totals: { marginTop: 12, flexDirection: "row", justifyContent: "space-between" },
  totalsText: { fontFamily: font, fontSize: 13, color: "#9A9A9A" },
  logSub: { fontFamily: font, fontSize: 13, color: colors.muted, marginTop: -4 },
  quick: { marginTop: 12, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, backgroundColor: colors.ink },
  quickName: { fontFamily: font, fontSize: 13, fontWeight: "800", color: "#fff" },
  quickKcal: { marginTop: 1, fontFamily: font, fontSize: 11, color: colors.lime, fontWeight: "700" },
});
