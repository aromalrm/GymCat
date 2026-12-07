import { useEffect, useRef, type ComponentRef } from "react";
import { Platform, View, type ViewStyle } from "react-native";
import type { Exercise } from "../data/exercises";
import { usePrefs } from "../lib/prefs";

/** A single chalk drawing of an exercise, used for thumbnails and onboarding art. */
export function ChalkStill({ exercise, style, phase, zoom, transparent }: { exercise: Exercise; style?: ViewStyle; phase?: number; zoom?: number; transparent?: boolean }) {
  const host = useRef<ComponentRef<typeof View>>(null);
  const { theme } = usePrefs();

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = host.current as unknown as HTMLElement | null;
    if (!el) return;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "width:100%;height:100%;display:block";
    el.appendChild(canvas);
    let cancelled = false;
    const draw = () =>
      import("../three/chalk").then(({ drawChalkStill }) => {
        if (!cancelled) drawChalkStill(canvas, exercise, { hot: theme.hot, phase, zoom, transparent });
      });
    draw();
    // Redraw once the handwriting font is in, and when the box changes size.
    document.fonts?.ready.then(draw);
    const ro = new ResizeObserver(() => draw());
    ro.observe(el);
    return () => {
      cancelled = true;
      ro.disconnect();
      canvas.remove();
    };
  }, [exercise, theme.hot, phase, zoom, transparent]);

  return <View ref={host} style={[{ overflow: "hidden", backgroundColor: transparent ? "transparent" : "#161616" }, style]} />;
}
