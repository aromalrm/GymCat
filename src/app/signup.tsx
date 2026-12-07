import { Redirect, router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ChalkStill } from "../components/chalk-still";
import { Field, Pill, Step, ob, s } from "../components/onboarding-kit";
import { exercises, groups } from "../data/exercises";
import { calorieTarget, hashPassword, newSalt, usePrefs, type Gender, type Goal } from "../lib/prefs";

const font = "Inter, system-ui, sans-serif";
const STEPS = ["email", "password", "name", "about", "goal", "lifts"] as const;
type StepId = (typeof STEPS)[number] | "building";

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
const num = (v: string) => (v.trim() === "" ? NaN : Number(v));

const goals: { id: Goal; title: string; line: string }[] = [
  { id: "cut", title: "Lose fat", line: "Keep the strength, lose the fluff." },
  { id: "maintain", title: "Stay lean", line: "Hold your weight, keep getting stronger." },
  { id: "bulk", title: "Build muscle", line: "Eat a little more, lift a lot more." },
];

export default function Signup() {
  const { loaded, signedIn, createAccount } = usePrefs();
  const [step, setStep] = useState<StepId>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [name, setName] = useState("");
  const [tips, setTips] = useState(true);
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [gender, setGender] = useState<Gender | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [touched, setTouched] = useState(false);

  const i = STEPS.indexOf(step as (typeof STEPS)[number]);
  const go = (to: StepId) => {
    setTouched(false);
    setStep(to);
  };
  const back = () => (i <= 0 ? router.back() : go(STEPS[i - 1]));
  const next = () => go(STEPS[i + 1] ?? "building");

  const aboutErr = useMemo(() => {
    const a = num(age);
    const h = num(height);
    const w = num(weight);
    return {
      age: !(a >= 13 && a <= 100) ? "Enter an age between 13 and 100." : null,
      height: !(h >= 120 && h <= 230) ? "Enter your height in cm (120–230)." : null,
      weight: !(w >= 35 && w <= 250) ? "Enter your weight in kg (35–250)." : null,
      gender: gender ? null : "Pick one.",
    };
  }, [age, height, weight, gender]);
  const aboutOk = !aboutErr.age && !aboutErr.height && !aboutErr.weight && !aboutErr.gender;
  const target = aboutOk && goal ? calorieTarget({ age: num(age), heightCm: num(height), weightKg: num(weight), gender: gender!, goal }) : null;

  if (loaded && signedIn && step !== "building") return <Redirect href="/" />;

  const finish = async () => {
    go("building");
    const salt = newSalt();
    createAccount({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      salt,
      passHash: await hashPassword(password, salt),
      age: num(age),
      heightCm: num(height),
      weightKg: num(weight),
      gender: gender!,
      goal: goal!,
      calorieTarget: target ?? 2000,
      favorites: picked,
      tips,
      createdAt: new Date().toISOString(),
    });
  };

  if (step === "building") return <Building name={name.trim().split(" ")[0]} target={target ?? 2000} lifts={picked.length} />;

  const T = "Create account";
  const total = STEPS.length;

  if (step === "email")
    return (
      <Step title={T} step={i} total={total} onBack={back} footer={<Pill label="Next" disabled={!emailOk(email)} onPress={next} />}>
        <Text style={s.h1}>What's your email?</Text>
        <View style={{ height: 24 }} />
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          onBlur={() => setTouched(true)}
          onSubmitEditing={() => emailOk(email) && next()}
          placeholder="you@example.com"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          autoFocus
          hint="You'll use this to log in."
          error={touched && email && !emailOk(email) ? "That email doesn't look right." : null}
        />
      </Step>
    );

  if (step === "password")
    return (
      <Step title={T} step={i} total={total} onBack={back} footer={<Pill label="Next" disabled={password.length < 8} onPress={next} />}>
        <Text style={s.h1}>Create a password</Text>
        <View style={{ height: 24 }} />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={() => password.length >= 8 && next()}
          secureTextEntry={!show}
          autoComplete="new-password"
          autoFocus
          hint="Use at least 8 characters."
          right={
            <Pressable onPress={() => setShow((v) => !v)} style={styles.eye} accessibilityRole="button" accessibilityLabel={show ? "Hide password" : "Show password"}>
              <Text style={styles.eyeText}>{show ? "Hide" : "Show"}</Text>
            </Pressable>
          }
        />
        <View style={styles.meter}>
          {[8, 12, 16].map((n) => (
            <View key={n} style={[styles.meterBar, password.length >= n && { backgroundColor: ob.red }]} />
          ))}
        </View>
      </Step>
    );

  if (step === "name")
    return (
      <Step title={T} step={i} total={total} onBack={back} footer={<Pill label="Next" disabled={!name.trim()} onPress={next} />}>
        <Text style={s.h1}>What's your name?</Text>
        <View style={{ height: 24 }} />
        <Field label="Name" value={name} onChangeText={setName} onSubmitEditing={() => name.trim() && next()} autoComplete="name" autoFocus hint="This appears on your profile." />
        <View style={styles.rule} />
        <Check checked={tips} onToggle={() => setTips((v) => !v)} label="Send me training tips and new exercises by email." />
        <Text style={styles.legal}>Your details stay on this device until GymCat accounts go live.</Text>
      </Step>
    );

  if (step === "about")
    return (
      <Step title={T} step={i} total={total} onBack={back} footer={<Pill label="Next" disabled={!aboutOk} onPress={next} />}>
        <Text style={s.h1}>Tell us about you</Text>
        <Text style={s.sub}>We use this to set your calorie target. Metric units.</Text>
        <View style={{ height: 24, }} />
        <View style={{ gap: 18 }}>
          <Field label="Age" value={age} onChangeText={setAge} inputMode="numeric" placeholder="28" onBlur={() => setTouched(true)} error={touched && age ? aboutErr.age : null} />
          <View style={styles.pair}>
            <View style={{ flex: 1 }}>
              <Field label="Height (cm)" value={height} onChangeText={setHeight} inputMode="decimal" placeholder="175" error={touched && height ? aboutErr.height : null} onBlur={() => setTouched(true)} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Weight (kg)" value={weight} onChangeText={setWeight} inputMode="decimal" placeholder="72" error={touched && weight ? aboutErr.weight : null} onBlur={() => setTouched(true)} />
            </View>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={styles.label}>Gender</Text>
            <View style={styles.chips}>
              {(["female", "male", "other"] as const).map((g) => (
                <Pressable key={g} onPress={() => setGender(g)} style={[styles.chip, gender === g && styles.chipOn]} accessibilityRole="radio" accessibilityState={{ checked: gender === g }}>
                  <Text style={[styles.chipText, gender === g && styles.chipTextOn]}>{g[0].toUpperCase() + g.slice(1)}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Step>
    );

  if (step === "goal")
    return (
      <Step title={T} step={i} total={total} onBack={back} footer={<Pill label="Next" disabled={!goal} onPress={next} />}>
        <Text style={s.h1}>What's your goal?</Text>
        <Text style={s.sub}>You can change this later.</Text>
        <View style={{ height: 22 }} />
        <View style={{ gap: 10 }}>
          {goals.map((g) => {
            const on = goal === g.id;
            return (
              <Pressable key={g.id} onPress={() => setGoal(g.id)} style={[styles.goal, on && styles.goalOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.goalTitle}>{g.title}</Text>
                  <Text style={styles.goalLine}>{g.line}</Text>
                </View>
                <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>
              </Pressable>
            );
          })}
        </View>
        {target ? (
          <View style={styles.target}>
            <Text style={styles.targetK}>YOUR DAILY TARGET</Text>
            <Text style={styles.targetV}>{target.toLocaleString("en-US")} kcal</Text>
          </View>
        ) : null}
      </Step>
    );

  // step === "lifts": pick 3 or more
  const q = query.trim().toLowerCase();
  const shown = exercises.filter((e) => !q || e.name.toLowerCase().includes(q) || e.group.toLowerCase().includes(q));
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <Step
      title={T}
      step={i}
      total={total}
      onBack={back}
      footer={
        <View style={styles.doneRow}>
          <Text style={styles.count}>{picked.length < 3 ? `Pick ${3 - picked.length} more` : `${picked.length} picked`}</Text>
          <View style={{ width: 160 }}>
            <Pill label="Done" kind="white" disabled={picked.length < 3} onPress={finish} />
          </View>
        </View>
      }
    >
      <Text style={s.h1}>Pick 3 or more lifts you love.</Text>
      <View style={styles.search}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search" placeholderTextColor="#5E5E5E" style={styles.searchInput} accessibilityLabel="Search lifts" />
      </View>
      <View style={styles.groupRow}>
        {groups.map((g) => (
          <Pressable key={g} onPress={() => setQuery(query.toLowerCase() === g.toLowerCase() ? "" : g)} style={[styles.gChip, query.toLowerCase() === g.toLowerCase() && styles.gChipOn]}>
            <Text style={[styles.gChipText, query.toLowerCase() === g.toLowerCase() && { color: "#000" }]}>{g}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.bubbles}>
        {shown.map((e) => {
          const on = picked.includes(e.id);
          return (
            <Pressable key={e.id} onPress={() => toggle(e.id)} style={styles.bubble} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={e.name}>
              <View style={[styles.bubbleRing, on && styles.bubbleRingOn]}>
                <ChalkStill exercise={e} style={styles.bubbleArt} zoom={1.05} />
              </View>
              {on ? (
                <View style={styles.tick}>
                  <Text style={styles.tickText}>✓</Text>
                </View>
              ) : null}
              <Text style={styles.bubbleName} numberOfLines={2}>
                {e.name}
              </Text>
            </Pressable>
          );
        })}
        {shown.length === 0 ? <Text style={s.sub}>No lifts match “{query}”.</Text> : null}
      </View>
    </Step>
  );
}

function Check({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  return (
    <Pressable onPress={onToggle} style={styles.check} accessibilityRole="checkbox" accessibilityState={{ checked }}>
      <View style={[styles.box, checked && styles.boxOn]}>{checked ? <Text style={styles.boxTick}>✓</Text> : null}</View>
      <Text style={styles.checkText}>{label}</Text>
    </Pressable>
  );
}

function Building({ name, target, lifts }: { name: string; target: number; lifts: number }) {
  const lines = [`Daily target set: ${target.toLocaleString("en-US")} kcal`, `${lifts} favourite lifts added`, "Your training week is ready"];
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n > lines.length) {
      router.replace("/");
      return;
    }
    const t = setTimeout(() => setN((x) => x + 1), n === 0 ? 500 : 750);
    return () => clearTimeout(t);
  }, [n, lines.length]);
  return (
    <View style={[s.screen, styles.building]}>
      <View style={s.col}>
        <View style={styles.pulse}>
          <View style={styles.pulseDot} />
        </View>
        <Text style={[s.h1, { textAlign: "center", marginTop: 26 }]}>Building your plan{name ? `, ${name}` : ""}…</Text>
        <View style={styles.lines}>
          {lines.map((l, k) => (
            <Text key={l} style={[styles.line, k < n && styles.lineOn]}>
              {k < n ? "✓ " : "· "}
              {l}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  eye: { paddingHorizontal: 14, paddingVertical: 10 },
  eyeText: { color: ob.muted, fontFamily: font, fontSize: 13, fontWeight: "700" },
  meter: { flexDirection: "row", gap: 6, marginTop: 12 },
  meterBar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: "#2E2E2E" },
  rule: { height: 1, backgroundColor: "#2A2A2A", marginVertical: 24 },
  check: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  box: { width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: "#8A8A8A", alignItems: "center", justifyContent: "center", marginTop: 1 },
  boxOn: { backgroundColor: ob.red, borderColor: ob.red },
  boxTick: { color: "#000", fontSize: 13, fontWeight: "900" },
  checkText: { flex: 1, color: ob.text, fontFamily: font, fontSize: 14, lineHeight: 20 },
  legal: { marginTop: 18, color: ob.muted, fontFamily: font, fontSize: 12, lineHeight: 18 },
  pair: { flexDirection: "row", gap: 12 },
  label: { color: ob.text, fontFamily: font, fontSize: 15, fontWeight: "700" },
  chips: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 999, borderWidth: 1, borderColor: "#5A5A5A" },
  chipOn: { backgroundColor: ob.red, borderColor: ob.red },
  chipText: { color: ob.text, fontFamily: font, fontSize: 14, fontWeight: "600" },
  chipTextOn: { color: "#000" },
  goal: { flexDirection: "row", alignItems: "center", gap: 14, padding: 18, borderRadius: 10, backgroundColor: ob.panel, borderWidth: 1.5, borderColor: "transparent" },
  goalOn: { borderColor: ob.red },
  goalTitle: { color: ob.text, fontFamily: font, fontSize: 18, fontWeight: "800" },
  goalLine: { marginTop: 3, color: ob.muted, fontFamily: font, fontSize: 14 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: "#6A6A6A", alignItems: "center", justifyContent: "center" },
  radioOn: { borderColor: ob.red },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: ob.red },
  target: { marginTop: 22, padding: 18, borderRadius: 10, backgroundColor: "#1A0F0F", borderWidth: 1, borderColor: "#4A1C1C" },
  targetK: { color: ob.red, fontFamily: font, fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  targetV: { marginTop: 4, color: ob.text, fontFamily: font, fontSize: 28, fontWeight: "900", letterSpacing: -0.6 },
  search: { marginTop: 22, flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 6, paddingHorizontal: 12 },
  searchIcon: { fontSize: 20, color: "#121212", marginRight: 6 },
  searchInput: { flex: 1, paddingVertical: 12, fontFamily: font, fontSize: 16, fontWeight: "600", color: "#121212", outlineStyle: "none" } as object,
  groupRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  gChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: "#2A2A2A" },
  gChipOn: { backgroundColor: ob.red },
  gChipText: { color: ob.text, fontFamily: font, fontSize: 13, fontWeight: "600" },
  bubbles: { marginTop: 22, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 22 },
  bubble: { width: "31%" as unknown as number, alignItems: "center" },
  bubbleRing: { width: 112, height: 112, borderRadius: 56, padding: 3, borderWidth: 3, borderColor: "transparent" },
  bubbleRingOn: { borderColor: ob.red },
  bubbleArt: { width: "100%" as unknown as number, height: "100%" as unknown as number, borderRadius: 999 },
  tick: { position: "absolute", top: 4, right: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: ob.red, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: ob.bg },
  tickText: { color: "#000", fontWeight: "900", fontSize: 13 },
  bubbleName: { marginTop: 8, textAlign: "center", color: ob.text, fontFamily: font, fontSize: 13, fontWeight: "700", lineHeight: 17 },
  doneRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  count: { color: ob.muted, fontFamily: font, fontSize: 14, fontWeight: "600" },
  building: { alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  pulse: { alignSelf: "center", width: 86, height: 86, borderRadius: 43, backgroundColor: "rgba(255,59,59,0.16)", alignItems: "center", justifyContent: "center" },
  pulseDot: { width: 40, height: 40, borderRadius: 20, backgroundColor: ob.red },
  lines: { marginTop: 26, gap: 10, alignItems: "center" },
  line: { color: "#5A5A5A", fontFamily: font, fontSize: 15, fontWeight: "600" },
  lineOn: { color: ob.text },
});
