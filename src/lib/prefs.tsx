import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import { avatarById, type CatAvatar } from "../data/avatars";
import { themeById, type AppTheme } from "../theme";

const KEY = "gymcat.prefs.v1";

export type Goal = "cut" | "maintain" | "bulk";
export type Gender = "female" | "male" | "other";

/** Kept on this device until real accounts (Supabase) are switched on. */
export type Account = {
  name: string;
  email: string;
  /** SHA-256 of salt + password; the password itself is never stored. */
  passHash: string;
  salt: string;
  age: number;
  heightCm: number;
  weightKg: number;
  gender: Gender;
  goal: Goal;
  calorieTarget: number;
  favorites: string[];
  tips: boolean;
  createdAt: string;
};

type Prefs = {
  loaded: boolean;
  avatar: CatAvatar;
  theme: AppTheme;
  account: Account | null;
  signedIn: boolean;
  setAvatar: (id: string) => void;
  setTheme: (id: string) => void;
  /** Saves a new account and signs in. */
  createAccount: (a: Account) => void;
  signIn: () => void;
  signOut: () => void;
  setFavorites: (ids: string[]) => void;
};

export async function hashPassword(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const newSalt = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");

/** Mifflin–St Jeor with a moderate activity factor, nudged for the goal. */
export function calorieTarget(a: { age: number; heightCm: number; weightKg: number; gender: Gender; goal: Goal }) {
  const base = 10 * a.weightKg + 6.25 * a.heightCm - 5 * a.age + (a.gender === "male" ? 5 : a.gender === "female" ? -161 : -78);
  const adj = a.goal === "cut" ? -450 : a.goal === "bulk" ? 300 : 0;
  return Math.max(1200, Math.round((base * 1.55 + adj) / 10) * 10);
}

const Ctx = createContext<Prefs | null>(null);

function applyTheme(t: AppTheme) {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  const root = document.documentElement.style;
  root.setProperty("--accent", t.accent);
  root.setProperty("--accent-tint", t.accentTint);
  root.setProperty("--hot", t.hot);
  root.setProperty("--hot-deep", t.hotDeep);
  // Redraw the favicon in the theme's colours.
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (!g) return;
  g.fillStyle = t.tile;
  g.beginPath();
  g.roundRect(0, 0, 64, 64, 16);
  g.fill();
  g.fillStyle = t.mark;
  g.font = "700 40px Inter, system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("G", 32, 35);
  let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.href = c.toDataURL("image/png");
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [avatarId, setAvatarId] = useState("gym-king");
  const [themeId, setThemeId] = useState("lime");
  const [account, setAccount] = useState<Account | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as { avatar?: string; theme?: string; account?: Account | null; signedIn?: boolean };
        if (saved.avatar) setAvatarId(saved.avatar);
        if (saved.theme) setThemeId(saved.theme);
        if (saved.account) setAccount(saved.account);
        setSignedIn(!!saved.account && !!saved.signedIn);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    applyTheme(themeById(themeId));
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify({ avatar: avatarId, theme: themeId, account, signedIn })).catch(() => {});
  }, [avatarId, themeId, account, signedIn, loaded]);

  return (
    <Ctx.Provider
      value={{
        loaded,
        avatar: avatarById(avatarId),
        theme: themeById(themeId),
        account,
        signedIn,
        setAvatar: setAvatarId,
        setTheme: setThemeId,
        createAccount: (a) => {
          setAccount(a);
          setSignedIn(true);
        },
        signIn: () => setSignedIn(true),
        signOut: () => setSignedIn(false),
        setFavorites: (ids) => setAccount((a) => (a ? { ...a, favorites: ids } : a)),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function usePrefs() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePrefs needs PrefsProvider");
  return v;
}
