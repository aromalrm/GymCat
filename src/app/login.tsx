import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Field, Mark, Pill, Step, ob, s } from "../components/onboarding-kit";
import { hashPassword, usePrefs } from "../lib/prefs";

const font = "Inter, system-ui, sans-serif";

export default function Login() {
  const { loaded, signedIn, account, signIn } = usePrefs();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loaded && signedIn) return <Redirect href="/" />;

  const submit = async () => {
    if (busy) return;
    setError(null);
    if (!account) {
      setError("There's no GymCat account on this device yet.");
      return;
    }
    setBusy(true);
    const hash = await hashPassword(password, account.salt);
    setBusy(false);
    if (email.trim().toLowerCase() !== account.email || hash !== account.passHash) {
      setError("Incorrect email or password.");
      return;
    }
    signIn();
    router.replace("/");
  };

  return (
    <Step title="" onBack={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))}>
      <View style={styles.brand}>
        <Mark size={52} />
        <Text style={[s.h1, styles.title]}>Log in to GymCat</Text>
      </View>
      {error ? (
        <View style={styles.banner} accessibilityLiveRegion="polite">
          <Text style={styles.bannerText}>⚠ {error}</Text>
          {!account ? (
            <Pressable onPress={() => router.replace("/signup")} accessibilityRole="link">
              <Text style={styles.bannerLink}>Sign up free</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <View style={{ gap: 18 }}>
        <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" autoComplete="email" inputMode="email" autoCapitalize="none" autoFocus />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
          secureTextEntry={!show}
          autoComplete="current-password"
          right={
            <Pressable onPress={() => setShow((v) => !v)} style={styles.eye} accessibilityRole="button" accessibilityLabel={show ? "Hide password" : "Show password"}>
              <Text style={styles.eyeText}>{show ? "Hide" : "Show"}</Text>
            </Pressable>
          }
        />
      </View>
      <View style={{ height: 28 }} />
      <Pill label={busy ? "Logging in…" : "Log in"} disabled={!email.trim() || !password || busy} onPress={submit} />
      <View style={styles.rule} />
      <View style={styles.foot}>
        <Text style={styles.footText}>Don't have an account?</Text>
        <Pressable onPress={() => router.replace("/signup")} accessibilityRole="link">
          <Text style={styles.footLink}>Sign up for GymCat</Text>
        </Pressable>
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: "center", marginBottom: 28 },
  title: { marginTop: 18, textAlign: "center" },
  banner: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10, backgroundColor: "#3A1414", borderRadius: 6, padding: 14, marginBottom: 22 },
  bannerText: { color: "#fff", fontFamily: font, fontSize: 14, fontWeight: "600" },
  bannerLink: { color: ob.red, fontFamily: font, fontSize: 14, fontWeight: "800", textDecorationLine: "underline" },
  eye: { paddingHorizontal: 14, paddingVertical: 10 },
  eyeText: { color: ob.muted, fontFamily: font, fontSize: 13, fontWeight: "700" },
  rule: { height: 1, backgroundColor: "#2A2A2A", marginVertical: 28 },
  foot: { alignItems: "center", gap: 6 },
  footText: { color: ob.muted, fontFamily: font, fontSize: 15 },
  footLink: { color: ob.text, fontFamily: font, fontSize: 15, fontWeight: "800", textDecorationLine: "underline" },
});
