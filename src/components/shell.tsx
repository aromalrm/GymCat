import { Image } from "expo-image";
import { Link, Redirect, usePathname } from "expo-router";
import { useState, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { avatarSvg } from "../data/avatars";
import { usePrefs } from "../lib/prefs";
import { colors, font } from "../theme";
import { Kicker } from "./cat-logo";
import { Mark } from "./onboarding-kit";
import { ProfileSheet } from "./profile-sheet";

const items = [
  { href: "/", label: "Today", icon: "⌂" },
  { href: "/workout", label: "Workout", icon: "▦" },
  { href: "/exercises", label: "Exercises", icon: "◎" },
  { href: "/nutrition", label: "Nutrition", icon: "◉" },
  { href: "/progress", label: "Progress", icon: "▮" },
] as const;

const web = Platform.OS === "web";
const fixed = (web ? "fixed" : "absolute") as "absolute";

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { avatar, theme, account, loaded, signedIn } = usePrefs();
  const [profile, setProfile] = useState(false);
  // Signed-out visitors go through the onboarding first.
  if (loaded && !signedIn) return <Redirect href="/welcome" />;
  if (!loaded)
    return (
      <View style={[styles.root, styles.loading]}>
        <View dataSet={{ anim: "pop" }}>
          <Mark size={72} />
        </View>
      </View>
    );
  const avatarUri = avatarSvg(avatar, theme.accent, theme.hot);
  const first = account?.name.trim().split(/\s+/)[0];

  return (
    <View style={styles.root}>
      {/* Desktop sidebar */}
      <View style={styles.sidebar} dataSet={{ only: "desk" }}>
        <View>
          <View style={styles.brand}>
            <Mark size={40} />
            <Text style={styles.mark}>GymCat</Text>
          </View>
          <Pressable style={styles.me} onPress={() => setProfile(true)} accessibilityRole="button" accessibilityLabel="Open profile">
            <Image source={{ uri: avatarUri }} style={styles.meAvatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.meName} numberOfLines={1}>
                {account?.name || avatar.name}
              </Text>
              <Text style={styles.meSub} numberOfLines={1}>
                {avatar.name} · {theme.name}
              </Text>
            </View>
            <Text style={styles.meChev}>›</Text>
          </Pressable>
          <View style={styles.nav} role="navigation" aria-label="Main">
            {items.map((item) => {
              const active = path === item.href;
              return (
                <Link key={item.href} href={item.href} asChild>
                  <Pressable style={StyleSheet.flatten([styles.navItem, active && styles.navItemActive])} aria-current={active ? "page" : undefined}>
                    <Text style={[styles.navIcon, active && styles.navIconActive]}>{item.icon}</Text>
                    <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
                  </Pressable>
                </Link>
              );
            })}
          </View>
        </View>
        <View>
          <View style={styles.keep}>
            <Kicker on="dark" size={14} style={styles.keepK}>KEEP SHOWING UP</Kicker>
            <Text style={styles.keepV}>2 of 3 workouts</Text>
            <View style={styles.track}>
              <View style={styles.bar} dataSet={{ anim: "grow-x" }} />
            </View>
            <Text style={styles.keepN}>One more. You’ve got this.</Text>
          </View>
          <Text style={styles.club}>GYMCAT / STRENGTH CLUB</Text>
          <Text style={styles.clubLine}>A little stronger, every day.</Text>
        </View>
      </View>

      {/* Phone header */}
      <View style={styles.appBar} dataSet={{ only: "phone", shell: "bar" }}>
        <View style={styles.brand}>
          <Mark size={34} />
          <Text style={styles.appTitle}>GymCat</Text>
        </View>
        <Pressable onPress={() => setProfile(true)} style={styles.appMe} accessibilityRole="button" accessibilityLabel="Open profile">
          {first ? <Text style={styles.appMeName}>{first}</Text> : null}
          <Image source={{ uri: avatarUri }} style={styles.appAvatar} />
        </Pressable>
      </View>

      <View style={styles.main} dataSet={{ shell: "main" }}>
        {/* Keyed by route, so every page slides in. */}
        <View key={path} style={{ flex: 1 }} dataSet={{ anim: "rise" }}>
          {children}
        </View>
      </View>

      {/* Phone tab bar */}
      <View style={styles.tabs} dataSet={{ only: "phone", shell: "tabs" }} role="navigation" aria-label="Main">
        {items.map((item) => {
          const active = path === item.href;
          return (
            <Link key={item.href} href={item.href} asChild>
              <Pressable style={styles.tab} aria-current={active ? "page" : undefined} accessibilityLabel={item.label}>
                <View style={[styles.tabIconWrap, active && styles.tabIconOn]} dataSet={active ? { anim: "pop" } : undefined}>
                  <Text style={[styles.tabIcon, active && styles.tabIconTextOn]}>{item.icon}</Text>
                </View>
                <Text style={[styles.tabLabel, active && styles.tabLabelOn]}>{item.label}</Text>
              </Pressable>
            </Link>
          );
        })}
      </View>
      <ProfileSheet open={profile} onClose={() => setProfile(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: "row", backgroundColor: colors.page, minHeight: web ? ("100vh" as unknown as number) : undefined },
  sidebar: {
    display: web ? "flex" : "none",
    width: 248,
    backgroundColor: colors.sidebar,
    paddingHorizontal: 18,
    paddingTop: 26,
    paddingBottom: 24,
    justifyContent: "space-between",
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  mark: { fontFamily: font, fontSize: 26, fontWeight: "900", letterSpacing: -0.8, color: "#fff" },
  me: { marginTop: 24, flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#1C1C1C", borderRadius: 16, padding: 10 },
  meAvatar: { width: 40, height: 40, borderRadius: 20 },
  meName: { fontFamily: font, fontSize: 14, fontWeight: "700", color: "#fff" },
  meSub: { marginTop: 2, fontFamily: font, fontSize: 11, color: "#9A9A9A" },
  meChev: { fontFamily: font, fontSize: 18, color: "#6B6B6B" },
  nav: { marginTop: 22, gap: 4 },
  navItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 999 },
  navItemActive: { backgroundColor: colors.lime },
  navIcon: { fontFamily: font, color: "#8A8A8A", width: 16 },
  navIconActive: { color: "#0E0E0E" },
  navLabel: { fontFamily: font, fontSize: 15, color: "#E6E6E6", fontWeight: "600" },
  navLabelActive: { color: "#0E0E0E", fontWeight: "800" },
  keep: { backgroundColor: "#1C1C1C", borderRadius: 16, padding: 14, marginBottom: 18 },
  keepK: { fontFamily: font, fontSize: 10, letterSpacing: 0.8, color: colors.lime, fontWeight: "800" },
  keepV: { marginTop: 8, fontFamily: font, fontSize: 15, fontWeight: "800", color: "#fff" },
  track: { marginTop: 10, height: 6, backgroundColor: "#2E2E2E", borderRadius: 99, overflow: "hidden" },
  bar: { width: "66%", height: 6, backgroundColor: colors.lime, borderRadius: 99 },
  keepN: { marginTop: 8, fontFamily: font, fontSize: 12, color: "#9A9A9A" },
  club: { fontFamily: font, fontSize: 11, letterSpacing: 0.8, color: "#fff", fontWeight: "800" },
  clubLine: { marginTop: 4, fontFamily: font, fontSize: 13, color: "#8A8A8A" },
  loading: { alignItems: "center", justifyContent: "center" },
  main: { flex: 1, backgroundColor: colors.page, paddingTop: web ? 0 : 60, paddingBottom: web ? 0 : 76 },
  appBar: {
    display: web ? "none" : "flex",
    position: fixed,
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    zIndex: 20,
    paddingHorizontal: 16,
    backgroundColor: "#0E0E0E",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  appTitle: { fontFamily: font, fontSize: 21, fontWeight: "900", letterSpacing: -0.6, color: "#fff" },
  appMe: { flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 12, paddingRight: 4, paddingVertical: 4, borderRadius: 999, backgroundColor: "#1C1C1C" },
  appMeName: { fontFamily: font, fontSize: 13, fontWeight: "700", color: "#fff" },
  appAvatar: { width: 32, height: 32, borderRadius: 16 },
  tabs: {
    display: web ? "none" : "flex",
    position: fixed,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    backgroundColor: "#0E0E0E",
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 8,
    paddingBottom: web ? ("max(10px, env(safe-area-inset-bottom))" as unknown as number) : 18,
    borderTopWidth: 1,
    borderTopColor: "#1F1F1F",
  },
  tab: { flex: 1, alignItems: "center", gap: 4, paddingVertical: 2 },
  tabIconWrap: { width: 46, height: 30, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  tabIconOn: { backgroundColor: colors.lime },
  tabIcon: { fontFamily: font, fontSize: 16, color: "#8A8A8A" },
  tabIconTextOn: { color: "#0E0E0E" },
  tabLabel: { fontFamily: font, fontSize: 11, fontWeight: "600", color: "#8A8A8A" },
  tabLabelOn: { color: "#fff", fontWeight: "800" },
});
