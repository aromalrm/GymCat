import { Slot } from "expo-router";
import { PrefsProvider } from "../lib/prefs";
// Fonts, the web manifest and the page <head> live in +html.tsx.
import "../global.css";

export default function RootLayout() {
  return (
    <PrefsProvider>
      {/* Slot renders only the current page, so canvases on pages you leave are torn down. */}
      <Slot />
    </PrefsProvider>
  );
}
