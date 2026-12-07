import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { avatars, avatarSvg } from "../data/avatars";
import { usePrefs } from "../lib/prefs";
import { colors, font, themes, type AppTheme } from "../theme";

type Tab = "avatar" | "theme";

const wrap = (i: number, n: number) => (i + n) % n;

export function ProfileSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { avatar, theme, account, setAvatar, setTheme, signOut } = usePrefs();
  const [tab, setTab] = useState<Tab>("avatar");
  const [ai, setAi] = useState(0);
  const [ti, setTi] = useState(0);
  const [spin, setSpin] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAi(avatars.findIndex((a) => a.id === avatar.id));
    setTi(themes.findIndex((t) => t.id === theme.id));
  }, [open, avatar.id, theme.id]);

  // "Surprise me" flicks through a few avatars before landing on a random one.
  const surprise = () => {
    if (spin) return;
    setSpin(true);
    const target = Math.floor(Math.random() * avatars.length);
    let steps = 8 + ((target - ai + avatars.length) % avatars.length);
    let i = ai;
    const tick = () => {
      i = wrap(i + 1, avatars.length);
      setAi(i);
      steps -= 1;
      if (steps > 0) setTimeout(tick, 60 + (8 - Math.min(8, steps)) * 25);
      else setSpin(false);
    };
    tick();
  };

  const a = avatars[ai] ?? avatars[0];
  const t = themes[ti] ?? themes[0];
  const prevA = avatars[wrap(ai - 1, avatars.length)];
  const nextA = avatars[wrap(ai + 1, avatars.length)];

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close profile" />
      <View style={styles.center} pointerEvents="box-none">
        <View style={styles.sheet}>
          <View style={styles.head}>
            <Text style={styles.title}>{tab === "avatar" ? "Pick your avatar" : "App theme"}</Text>
            <Pressable onPress={onClose} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>
          <View style={styles.tabs}>
            {(["avatar", "theme"] as const).map((k) => (
              <Pressable key={k} onPress={() => setTab(k)} style={[styles.tab, tab === k && styles.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: tab === k }}>
                <Text style={[styles.tabText, tab === k && styles.tabTextOn]}>{k === "avatar" ? "Avatar" : "Theme"}</Text>
              </Pressable>
            ))}
          </View>

          {tab === "avatar" ? (
            <>
              <View style={styles.carousel}>
                <Arrow dir="‹" onPress={() => setAi(wrap(ai - 1, avatars.length))} label="Previous avatar" />
                <Pressable onPress={() => setAi(wrap(ai - 1, avatars.length))} accessibilityLabel={prevA.name}>
                  <Image source={{ uri: avatarSvg(prevA, theme.accent, theme.hot) }} style={styles.side} />
                </Pressable>
                <Image source={{ uri: avatarSvg(a, theme.accent, theme.hot) }} style={styles.main} />
                <Pressable onPress={() => setAi(wrap(ai + 1, avatars.length))} accessibilityLabel={nextA.name}>
                  <Image source={{ uri: avatarSvg(nextA, theme.accent, theme.hot) }} style={styles.side} />
                </Pressable>
                <Arrow dir="›" onPress={() => setAi(wrap(ai + 1, avatars.length))} label="Next avatar" />
              </View>
              <Dots n={avatars.length} i={ai} />
              <Text style={styles.name}>{a.name.toUpperCase()}</Text>
              <Text style={styles.line}>{a.line}</Text>
              <Pressable
                style={styles.save}
                onPress={() => {
                  setAvatar(a.id);
                  onClose();
                }}
                accessibilityRole="button"
              >
                <Text style={styles.saveText}>{a.id === avatar.id ? "Your avatar" : "Save"}</Text>
              </Pressable>
              <Pressable onPress={surprise} style={styles.surprise} accessibilityRole="button">
                <Text style={styles.surpriseText}>🎲  Surprise me</Text>
              </Pressable>
            </>
          ) : (
            <>
              <View style={styles.carousel}>
                <Arrow dir="‹" onPress={() => setTi(wrap(ti - 1, themes.length))} label="Previous theme" />
                <Tile t={themes[wrap(ti - 1, themes.length)]} size={64} faded onPress={() => setTi(wrap(ti - 1, themes.length))} />
                <Tile t={t} size={112} />
                <Tile t={themes[wrap(ti + 1, themes.length)]} size={64} faded onPress={() => setTi(wrap(ti + 1, themes.length))} />
                <Arrow dir="›" onPress={() => setTi(wrap(ti + 1, themes.length))} label="Next theme" />
              </View>
              <Dots n={themes.length} i={ti} />
              <Text style={styles.name}>{t.name.toUpperCase()}</Text>
              <Text style={styles.line}>{t.line}</Text>
              <View style={styles.swatches}>
                {[t.accent, t.hot, t.tile].map((c, i) => (
                  <View key={i} style={[styles.swatch, { backgroundColor: c }]} />
                ))}
              </View>
              <Pressable style={styles.save} onPress={() => setTheme(t.id)} accessibilityRole="button">
                <Text style={styles.saveText}>{t.id === theme.id ? "✓ Your theme" : `Use ${t.name}`}</Text>
              </Pressable>
              <Text style={styles.note}>Changes the accent colours and the browser tab icon.</Text>
            </>
          )}
          <View style={styles.account}>
            <View style={{ flex: 1 }}>
              <Text style={styles.accName} numberOfLines={1}>{account?.name ?? "Guest"}</Text>
              {account ? <Text style={styles.accMail} numberOfLines={1}>{account.email} · {account.calorieTarget.toLocaleString("en-US")} kcal a day</Text> : null}
            </View>
            <Pressable
              onPress={() => {
                onClose();
                signOut();
                router.replace("/welcome");
              }}
              style={styles.logout}
              accessibilityRole="button"
            >
              <Text style={styles.logoutText}>Log out</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Arrow({ dir, onPress, label }: { dir: string; onPress: () => void; label: string }) {
  return (
    <Pressable onPress={onPress} style={styles.arrow} accessibilityRole="button" accessibilityLabel={label}>
      <Text style={styles.arrowText}>{dir}</Text>
    </Pressable>
  );
}

function Dots({ n, i }: { n: number; i: number }) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: n }, (_, k) => (
        <View key={k} style={[styles.dot, k === i && styles.dotOn]} />
      ))}
    </View>
  );
}

function Tile({ t, size, faded, onPress }: { t: AppTheme; size: number; faded?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityLabel={t.name}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.24,
          backgroundColor: t.tile,
          alignItems: "center",
          justifyContent: "center",
          opacity: faded ? 0.55 : 1,
          borderWidth: t.id === "chalk" ? 1 : 0,
          borderColor: colors.line,
        }}
      >
        <Text style={{ fontFamily: font, fontWeight: "800", fontSize: size * 0.52, color: t.mark, letterSpacing: -1 }}>G</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(26,28,22,0.45)" },
  center: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", padding: 20 },
  sheet: { width: 440, maxWidth: "100%", backgroundColor: colors.card, borderRadius: 26, padding: 22, alignItems: "stretch" },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontFamily: font, fontSize: 22, fontWeight: "700", letterSpacing: -0.4, color: colors.ink },
  close: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#F2F2F2", alignItems: "center", justifyContent: "center" },
  closeText: { fontSize: 13, color: colors.ink },
  tabs: { marginTop: 14, flexDirection: "row", backgroundColor: "#F2F2F2", borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: "center" },
  tabOn: { backgroundColor: colors.card },
  tabText: { fontFamily: font, fontSize: 13, color: colors.muted, fontWeight: "500" },
  tabTextOn: { color: colors.ink, fontWeight: "600" },
  carousel: { marginTop: 22, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, height: 124 },
  arrow: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  arrowText: { fontSize: 24, color: colors.faint },
  side: { width: 58, height: 58, borderRadius: 29, opacity: 0.55 },
  main: { width: 116, height: 116, borderRadius: 58 },
  dots: { marginTop: 12, flexDirection: "row", justifyContent: "center", gap: 5 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.line },
  dotOn: { width: 16, backgroundColor: colors.ink },
  name: { marginTop: 14, textAlign: "center", fontFamily: font, fontSize: 24, fontWeight: "800", letterSpacing: -0.3, color: colors.ink },
  line: { marginTop: 4, textAlign: "center", fontFamily: font, fontSize: 14, color: colors.muted },
  swatches: { marginTop: 12, flexDirection: "row", justifyContent: "center", gap: 8 },
  swatch: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: colors.line },
  save: { marginTop: 20, backgroundColor: colors.ink, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  saveText: { fontFamily: font, fontSize: 15, fontWeight: "600", color: "#fff" },
  surprise: { marginTop: 10, alignItems: "center", paddingVertical: 8 },
  surpriseText: { fontFamily: font, fontSize: 13, color: colors.muted, fontWeight: "500" },
  account: { marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.line, flexDirection: "row", alignItems: "center", gap: 12 },
  accName: { fontFamily: font, fontSize: 14, fontWeight: "700", color: colors.ink },
  accMail: { marginTop: 2, fontFamily: font, fontSize: 12, color: colors.muted },
  logout: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.line },
  logoutText: { fontFamily: font, fontSize: 13, fontWeight: "600", color: colors.ink },
  note: { marginTop: 10, textAlign: "center", fontFamily: font, fontSize: 12, color: colors.faint },
});
