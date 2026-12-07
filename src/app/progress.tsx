import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CountUp, Rise, delay } from "../components/motion";
import { Kicker } from "../components/cat-logo";
import { Shell } from "../components/shell";
import { colors, font } from "../theme";

const ranges = ["Week", "Month", "Year"] as const;
const bars = [
  { label: "May 26", h: 72 },
  { label: "Jun 2", h: 96 },
  { label: "Jun 9", h: 78 },
  { label: "Jun 16", h: 140 },
];

export default function Progress() {
  const [range, setRange] = useState<(typeof ranges)[number]>("Week");
  return (
    <Shell>
      <ScrollView>
        <View style={styles.top} dataSet={{ only: "desk" }}>
          <Kicker size={20} style={styles.overview}>Training insights</Kicker>
          <Text style={styles.date}>May 26 – Jun 16</Text>
        </View>
        <View style={styles.page} dataSet={{ pad: "page" }}>
          <Rise>
            <Kicker style={styles.eyebrow}>TRAINING INSIGHTS</Kicker>
            <Text style={styles.h1} dataSet={{ h1: "" }}>
              Your progress
            </Text>
            <Text style={styles.lede}>Small steps. Stronger every week.</Text>
            <View style={styles.tabs} accessibilityRole="tablist">
              {ranges.map((item) => (
                <Pressable key={item} onPress={() => setRange(item)} style={[styles.tab, range === item && styles.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: range === item }}>
                  <Text style={[styles.tabText, range === item && styles.tabTextOn]}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </Rise>

          <View style={styles.stats} dataSet={{ wrap: "" }}>
            <Rise delay={80} style={[styles.stat, styles.statBlack]}>
              <Text style={[styles.k, { color: colors.lime }]}>WORKOUTS</Text>
              <CountUp value={8} delay={120} style={[styles.big, { color: "#fff" }]} />
            </Rise>
            <Rise delay={140} style={styles.stat}>
              <Text style={styles.k}>TRAINING TIME</Text>
              <CountUp value={384} delay={180} format={(n) => `${Math.floor(n / 60)}h ${String(Math.round(n % 60)).padStart(2, "0")}m`} style={styles.big} />
            </Rise>
            <Rise delay={200} style={[styles.stat, styles.statRed]}>
              <Text style={[styles.k, { color: "#0E0E0E" }]}>NEW PRS</Text>
              <CountUp value={3} delay={240} style={[styles.big, { color: "#0E0E0E" }]} />
            </Rise>
          </View>

          <View style={styles.row} dataSet={{ stack: "" }}>
            <Rise delay={260} style={styles.volume}>
              <View style={styles.volHead}>
                <View>
                  <Kicker on="dark" style={styles.volK}>TOTAL VOLUME</Kicker>
                  <View style={styles.volRow}>
                    <CountUp value={24850} duration={1200} delay={300} style={styles.volN} />
                    <Text style={styles.kg}> kg</Text>
                  </View>
                </View>
                <View style={styles.delta}>
                  <Text style={styles.deltaText}>↑ 12.8% vs. last month</Text>
                </View>
              </View>
              <View style={styles.chart}>
                {bars.map((bar, i) => (
                  <View key={bar.label} style={styles.col}>
                    <View style={[styles.bar, { height: bar.h }, bar.label === "Jun 16" && styles.barOn, delay(360 + i * 110)]} dataSet={{ anim: "grow-y" }} />
                    <Text style={[styles.barLabel, bar.label === "Jun 16" && { color: "#fff" }]}>{bar.label}</Text>
                  </View>
                ))}
              </View>
            </Rise>
            <Rise delay={340} style={styles.prs}>
              <View style={styles.prHead}>
                <Kicker size={20} style={styles.prTitle}>Personal records</Kicker>
                <Text style={styles.viewAll}>VIEW ALL</Text>
              </View>
              <Record name="Barbell bench press" date="Jun 12" value="65 kg" />
              <Record name="Barbell squat" date="Jun 9" value="90 kg" />
              <Record name="Deadlift" date="Jun 2" value="110 kg" />
            </Rise>
          </View>

          <Rise delay={420} style={styles.closingCard}>
            <Kicker on="red" size={26} style={styles.closing}>The work is adding up.</Kicker>
            <Text style={styles.closingSub}>Keep showing up. Every rep is an investment in your stronger self.</Text>
          </Rise>
        </View>
      </ScrollView>
    </Shell>
  );
}

function Record({ name, date, value }: { name: string; date: string; value: string }) {
  return (
    <View style={styles.pr}>
      <View>
        <Text style={styles.prName}>{name}</Text>
        <Text style={styles.prDate}>{date}</Text>
      </View>
      <View style={styles.prBadge}>
        <Text style={styles.prVal}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 36, paddingBottom: 40 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 36, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
  overview: { fontFamily: font, fontSize: 15, fontWeight: "700", color: colors.ink },
  date: { fontFamily: font, color: colors.muted, fontSize: 14 },
  tabs: { marginTop: 18, alignSelf: "flex-start", flexDirection: "row", backgroundColor: "#E8E8E8", borderRadius: 999, padding: 4, gap: 4 },
  tab: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 999 },
  tabOn: { backgroundColor: colors.ink },
  tabText: { fontFamily: font, color: colors.muted, fontSize: 13, fontWeight: "700" },
  tabTextOn: { color: "#fff", fontWeight: "800" },
  eyebrow: { marginTop: 24, fontFamily: font, fontSize: 11, letterSpacing: 1.4, color: colors.red, fontWeight: "800" },
  h1: { marginTop: 8, fontFamily: font, fontSize: 44, lineHeight: 48, fontWeight: "900", letterSpacing: -1.6, color: colors.ink },
  lede: { marginTop: 8, fontFamily: font, fontSize: 16, color: colors.muted },
  stats: { marginTop: 20, flexDirection: "row", gap: 14 },
  stat: { flex: 1, backgroundColor: "#fff", borderRadius: 22, padding: 18, minHeight: 112, justifyContent: "space-between" },
  statBlack: { backgroundColor: colors.ink },
  statRed: { backgroundColor: colors.lime },
  k: { fontFamily: font, fontSize: 11, letterSpacing: 0.8, color: colors.faint, fontWeight: "800" },
  big: { marginTop: 8, fontFamily: font, fontSize: 32, fontWeight: "900", color: colors.ink, letterSpacing: -1 },
  row: { marginTop: 16, flexDirection: "row", gap: 16, alignItems: "stretch" },
  volume: { flex: 1.7, backgroundColor: colors.dark, borderRadius: 26, padding: 22 },
  volHead: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "space-between", alignItems: "flex-start" },
  volK: { fontFamily: font, color: colors.lime, fontSize: 11, letterSpacing: 1.1, fontWeight: "800" },
  volRow: { flexDirection: "row", alignItems: "baseline", marginTop: 8 },
  volN: { fontFamily: font, color: "#fff", fontSize: 42, fontWeight: "900", letterSpacing: -1.4 },
  kg: { fontFamily: font, fontSize: 18, fontWeight: "600", color: "#BDBDBD" },
  delta: { backgroundColor: "#2A1414", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  deltaText: { fontFamily: font, color: colors.lime, fontSize: 12, fontWeight: "800" },
  chart: { marginTop: 28, flexDirection: "row", alignItems: "flex-end", gap: 18, height: 170 },
  col: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  bar: { width: "70%", backgroundColor: "#2B2B2B", borderRadius: 12 },
  barOn: { backgroundColor: colors.lime },
  barLabel: { marginTop: 8, fontFamily: font, color: "#8A8A8A", fontSize: 12, fontWeight: "600" },
  prs: { flex: 0.9, backgroundColor: "#fff", borderRadius: 24, padding: 18, gap: 10 },
  prHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  prTitle: { fontFamily: font, fontSize: 17, fontWeight: "900", color: colors.ink },
  viewAll: { fontFamily: font, fontSize: 11, letterSpacing: 0.8, color: colors.red, fontWeight: "800" },
  pr: { backgroundColor: "#F5F5F5", borderRadius: 16, padding: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  prName: { fontFamily: font, fontSize: 14, fontWeight: "800", color: colors.ink },
  prDate: { marginTop: 4, fontFamily: font, fontSize: 12, color: colors.muted },
  prBadge: { backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  prVal: { fontFamily: font, fontSize: 15, fontWeight: "900", color: "#fff" },
  closingCard: { marginTop: 16, backgroundColor: colors.lime, borderRadius: 22, padding: 20 },
  closing: { fontFamily: font, fontSize: 22, fontWeight: "900", letterSpacing: -0.5, color: "#0E0E0E" },
  closingSub: { marginTop: 6, fontFamily: font, color: "#0E0E0E", fontSize: 14 },
});
