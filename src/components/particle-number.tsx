import { useEffect, useRef, type ComponentRef } from "react";
import { Platform, Text, View } from "react-native";
import { font } from "../theme";

type P = { x: number; y: number; hx: number; hy: number; vx: number; vy: number; r: number; a: number };

/**
 * A big number drawn as grain. Particles settle into the glyph, re-form when the
 * value changes, and scatter away from the pointer.
 */
export function ParticleNumber({ value, size = 150, color = "#1A1C16" }: { value: string; size?: number; color?: string }) {
  const host = useRef<ComponentRef<typeof View>>(null);
  const api = useRef<{ set: (v: string) => void } | null>(null);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = host.current as unknown as HTMLElement | null;
    if (!el) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "width:100%;height:100%;display:block";
    el.appendChild(canvas);
    const ctx = canvas.getContext("2d")!;
    let W = 0;
    let H = 0;
    let parts: P[] = [];
    let current = value;
    const mouse = { x: -1e4, y: -1e4 };
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const targets = (text: string) => {
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const g = off.getContext("2d")!;
      g.fillStyle = "#000";
      g.font = `800 ${H * 0.95}px Inter, system-ui, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(text, W / 2, H * 0.54);
      const data = g.getImageData(0, 0, W, H).data;
      const out: [number, number][] = [];
      const step = Math.max(2, Math.round(2.2 * dpr));
      for (let y = 0; y < H; y += step)
        for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 128) out.push([x + (Math.random() - 0.5) * step, y + (Math.random() - 0.5) * step]);
      return out.sort(() => Math.random() - 0.5);
    };

    const set = (text: string) => {
      current = text;
      const t = targets(text);
      const next: P[] = [];
      for (let i = 0; i < t.length; i++) {
        const old = parts[i];
        const sx = old ? old.x : W / 2 + (Math.random() - 0.5) * W;
        const sy = old ? old.y : H / 2 + (Math.random() - 0.5) * H;
        next.push({
          x: sx,
          y: sy,
          hx: t[i][0],
          hy: t[i][1],
          vx: (Math.random() - 0.5) * 18 * dpr,
          vy: (Math.random() - 0.5) * 18 * dpr,
          r: (0.6 + Math.random() * 0.9) * dpr,
          a: 0.45 + Math.random() * 0.55,
        });
      }
      if (reduced) next.forEach((p) => ((p.x = p.hx), (p.y = p.hy)));
      parts = next;
    };

    const resize = () => {
      W = Math.max(1, Math.round(el.clientWidth * dpr));
      H = Math.max(1, Math.round(el.clientHeight * dpr));
      canvas.width = W;
      canvas.height = H;
      parts = [];
      set(current);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * dpr;
      mouse.y = (e.clientY - r.top) * dpr;
    };
    const onLeave = () => ((mouse.x = -1e4), (mouse.y = -1e4));
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let t = 0;
    const tick = () => {
      t += 1;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      const reach = 46 * dpr;
      for (const p of parts) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < reach * reach) {
          const f = (1 - Math.sqrt(d2) / reach) * 2.2 * dpr;
          const d = Math.sqrt(d2) || 1;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.vx += (p.hx - p.x) * 0.06;
        p.vy += (p.hy - p.y) * 0.06;
        p.vx *= 0.78;
        p.vy *= 0.78;
        p.x += p.vx;
        p.y += p.vy;
        const shimmer = reduced ? 0 : Math.sin(t * 0.05 + p.hx * 0.05) * 0.35 * dpr;
        ctx.globalAlpha = p.a;
        ctx.fillRect(p.x + shimmer, p.y, p.r * 1.6, p.r * 1.6);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    api.current = { set };

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.remove();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color]);

  useEffect(() => api.current?.set(value), [value]);

  return (
    <View ref={host} style={{ height: size, width: size * 0.9 }} accessibilityRole="text" accessibilityLabel={value}>
      {Platform.OS !== "web" && <Text style={{ fontFamily: font, fontSize: size * 0.8, fontWeight: "800", textAlign: "center" }}>{value}</Text>}
    </View>
  );
}
