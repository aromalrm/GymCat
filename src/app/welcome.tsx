import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { ChalkStill } from "../components/chalk-still";
import { Mark, Pill, ob, s } from "../components/onboarding-kit";
import { exerciseById } from "../data/exercises";
import { usePrefs } from "../lib/prefs";

const columns = [
  ["back-squat-barbell", "pull-up", "biceps-curl-dumbbell"],
  ["bench-press-barbell", "deadlift-barbell", "lateral-raise"],
  ["bent-over-row-barbell", "push-up", "overhead-press-dumbbell"],
  ["goblet-squat", "seated-cable-row", "chest-dip-assisted"],
];

const reduced = Platform.OS === "web" && typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// react-native-web passes these through to CSS animations.
const drift = (dir: 1 | -1, seconds: number) =>
  reduced
    ? {}
    : ({
        animationKeyframes: [{ "0%": { transform: `translateY(${dir * -40}px)` }, "100%": { transform: `translateY(${dir * 40}px)` } }],
        animationDuration: `${seconds}s`,
        animationDirection: "alternate",
        animationIterationCount: "infinite",
        animationTimingFunction: "ease-in-out",
      } as object);

export default function Welcome() {
  const { loaded, signedIn } = usePrefs();
  const [note, setNote] = useState<string | null>(null);
  if (loaded && signedIn) return <Redirect href="/" />;

  const social = (who: string) => setNote(`${who} sign-in arrives with real accounts. Use your email for now.`);

  return (
    <View style={[s.screen, styles.root]}>
      <View style={styles.collage} aria-hidden>
        {columns.map((col, i) => (
          <View key={i} style={[styles.column, { marginTop: i % 2 ? -60 : 10 }, drift(i % 2 ? 1 : -1, 9 + i * 2)]}>
            {col.map((id) => {
              const ex = exerciseById(id);
              return ex ? <ChalkStill key={id} exercise={ex} style={styles.tile} zoom={1.05} /> : null;
            })}
          </View>
        ))}
        <View style={styles.fade} />
      </View>

      <View style={styles.bottom}>
        <View style={s.col}>
          <View style={styles.brand}>
            <Mark size={56} />
          </View>
          <Text style={styles.headline}>Every rep, mapped.{"\n"}Free on GymCat.</Text>
          <View style={styles.buttons}>
            <Pill label="Sign up free" onPress={() => router.push("/signup")} />
            <Pill label="Continue with Google" kind="outline" onPress={() => social("Google")} />
            <Pill label="Continue with Apple" kind="outline" onPress={() => social("Apple")} />
            <Pill label="Log in" kind="ghost" onPress={() => router.push("/login")} />
          </View>
          {note ? (
            <Text style={styles.note} accessibilityLiveRegion="polite">
              {note}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { overflow: "hidden" },
  collage: { height: "48%" as unknown as number, minHeight: 300, flexDirection: "row", justifyContent: "center", gap: 12, paddingHorizontal: 12, overflow: "hidden" },
  column: { gap: 12, width: 170 },
  tile: { width: 170, height: 200, borderRadius: 14 },
  fade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "70%" as unknown as number,
    backgroundImage: `linear-gradient(to bottom, rgba(14,14,14,0), ${ob.bg} 92%)`,
  } as object,
  bottom: { flex: 1, paddingHorizontal: 24, paddingBottom: 36, justifyContent: "flex-start", marginTop: -40 },
  brand: { alignItems: "center" },
  headline: { marginTop: 18, textAlign: "center", color: "#fff", fontFamily: "Inter, system-ui, sans-serif", fontSize: 34, lineHeight: 40, fontWeight: "900", letterSpacing: -1 },
  buttons: { marginTop: 28, gap: 10 },
  note: { marginTop: 14, textAlign: "center", color: ob.muted, fontFamily: "Inter, system-ui, sans-serif", fontSize: 13 },
});
