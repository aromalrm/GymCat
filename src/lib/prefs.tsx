import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import { avatarById, type CatAvatar } from "../data/avatars";
import { themeById, type AppTheme } from "../theme";

const KEY = "gymcat.prefs.v1";

type Prefs = {
  avatar: CatAvatar;
  theme: AppTheme;
  setAvatar: (id: string) => void;
  setTheme: (id: string) => void;
};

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
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as { avatar?: string; theme?: string };
        if (saved.avatar) setAvatarId(saved.avatar);
        if (saved.theme) setThemeId(saved.theme);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    applyTheme(themeById(themeId));
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify({ avatar: avatarId, theme: themeId })).catch(() => {});
  }, [avatarId, themeId, loaded]);

  return (
    <Ctx.Provider value={{ avatar: avatarById(avatarId), theme: themeById(themeId), setAvatar: setAvatarId, setTheme: setThemeId }}>
      {children}
    </Ctx.Provider>
  );
}

export function usePrefs() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePrefs needs PrefsProvider");
  return v;
}
