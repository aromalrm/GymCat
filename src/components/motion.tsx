import { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";

const web = Platform.OS === "web";
const reduced = () => web && typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Fades and slides its children up on mount. Stagger siblings with `delay` (ms). */
export function Rise({ delay = 0, style, children }: { delay?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return (
    <View dataSet={{ anim: "rise" }} style={[style, web ? ({ animationDelay: `${delay}ms` } as object) : null]}>
      {children}
    </View>
  );
}

/** Animation delay for a View that carries `dataSet={{ anim: ... }}` (rise, grow-y, grow-x, pulse, pop, shine). */
export const delay = (ms: number) => (web && ms ? ({ animationDelay: `${ms}ms` } as object) : null);

/**
 * Counts up to `value` when it first appears and eases to new values after.
 * Starts from 0 on both server and client, so hydration matches.
 */
export function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString("en-US"),
  duration = 900,
  delay = 0,
  style,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  delay?: number;
  style?: StyleProp<TextStyle>;
}) {
  const [shown, setShownState] = useState(web ? 0 : value);
  const current = useRef(shown);
  const setShown = (n: number) => {
    current.current = n;
    setShownState(n);
  };
  useEffect(() => {
    if (!web || reduced()) {
      setShown(value);
      return;
    }
    let raf = 0;
    const from = current.current;
    const t0 = performance.now() + delay;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / duration));
      const e = 1 - Math.pow(1 - k, 3);
      setShown(from + (value - from) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, delay]);
  return (
    <Text style={style} accessibilityLabel={format(value)}>
      {format(shown)}
    </Text>
  );
}
