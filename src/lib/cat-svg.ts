// The GymCat mark as SVG text, shared by the logo component and the favicon.
/**
 * The GymCat mark: a cat in sunglasses.
 * - badge: black cat on a red disc (app icon, headers)
 * - ink:   black cat, no disc (light backgrounds)
 * - light: white cat with black shades (dark backgrounds)
 */
export type CatVariant = "badge" | "ink" | "light";

const RED = "#FF3B3B";
const INK = "#0E0E0E";
const WHITE = "#FFFFFF";

// Drawn on a 64×64 grid.
const HEAD = "M11 22 L12.5 5.5 L26 15.2 Q32 13.6 38 15.2 L51.5 5.5 L53 22 Q57.5 29 57 37 Q56 54 32 55.5 Q8 54 7 37 Q6.5 29 11 22 Z";
const EAR_L = "M15 11.5 L16 20 L22.2 15.6 Z";
const EAR_R = "M49 11.5 L48 20 L41.8 15.6 Z";
const LENS_L = "M12.2 27.5 H30 V30.5 Q30 39 21.6 39 Q13.4 39 12.4 31 Z";
const LENS_R = "M51.8 27.5 H34 V30.5 Q34 39 42.4 39 Q50.6 39 51.6 31 Z";

export function catSvg(variant: CatVariant = "badge", accent = RED, size?: number) {
  const head = variant === "light" ? WHITE : INK;
  const frame = variant === "light" ? INK : WHITE;
  const lens = INK;
  const glint = variant === "light" ? "rgba(255,255,255,0.85)" : WHITE;
  const smile = variant === "light" ? INK : WHITE;
  const disc = variant === "badge" ? `<circle cx="32" cy="32" r="32" fill="${accent}"/>` : "";
  // The badge shrinks the cat a little so the ears sit inside the disc.
  const fit = variant === "badge" ? `transform="translate(32 33.5) scale(0.82) translate(-32 -32)"` : "";
  const dims = size ? ` width="${size}" height="${size}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${dims}>${disc}<g ${fit}>
<path d="${HEAD}" fill="${head}"/>
<path d="${EAR_L}" fill="${accent}"/><path d="${EAR_R}" fill="${accent}"/>
<rect x="9.5" y="25.2" width="45" height="3.6" rx="1.8" fill="${frame}"/>
<path d="${LENS_L}" fill="${lens}" stroke="${frame}" stroke-width="1.8" stroke-linejoin="round"/>
<path d="${LENS_R}" fill="${lens}" stroke="${frame}" stroke-width="1.8" stroke-linejoin="round"/>
<path d="M16.5 31.2 L20.5 29.6 M16.8 34 L23 31.5" stroke="${glint}" stroke-width="1.3" stroke-linecap="round"/>
<path d="M38.5 31.2 L42.5 29.6 M38.8 34 L45 31.5" stroke="${glint}" stroke-width="1.3" stroke-linecap="round"/>
<path d="M29.4 42.2 H34.6 L32 45 Z" fill="${accent}"/>
<path d="M32 45 Q31.6 48.6 27.4 47.6 M32 45 Q33 48.4 37.6 46.2" fill="none" stroke="${smile}" stroke-width="1.5" stroke-linecap="round"/>
<path d="M21 44.5 L10 43 M21 47 L11 48.5 M43 44.5 L54 43 M43 47 L53 48.5" stroke="${smile}" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/>
</g></svg>`;
}

export const catUri = (variant: CatVariant = "badge", accent = RED) => `data:image/svg+xml;utf8,${encodeURIComponent(catSvg(variant, accent))}`;
