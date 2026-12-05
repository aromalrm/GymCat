export type CatAvatar = {
  id: string;
  name: string;
  line: string;
  fur: string;
  stripe?: string;
  gear: "crown" | "scar" | "shades" | "headband" | "horns" | "chonk" | "headphones" | "sweatband";
};

export const avatars: CatAvatar[] = [
  { id: "gym-king", name: "Gym King", line: "Rules the free-weight floor.", fur: "#F2A65A", stripe: "#D9822B", gear: "crown" },
  { id: "alley-cat", name: "Alley Cat", line: "Trains alone. Lifts anyway.", fur: "#9A9C97", stripe: "#6E726B", gear: "scar" },
  { id: "pull-day", name: "Pull Day", line: "Lives for back day.", fur: "#2E302C", gear: "shades" },
  { id: "hard-head", name: "Hard Head", line: "Breaks through every plateau.", fur: "#F4F1E8", gear: "headband" },
  { id: "the-tank", name: "The Tank", line: "Unstoppable once it gets going.", fur: "#7D8590", stripe: "#5C636C", gear: "horns" },
  { id: "chonk", name: "Big Chonk", line: "Bulking season, all year.", fur: "#E8C9A0", gear: "chonk" },
  { id: "night-shift", name: "Night Shift", line: "Lifts after dark.", fur: "#3B3550", gear: "headphones" },
  { id: "zoomies", name: "Zoomies", line: "Cardio is the warm-up.", fur: "#F7F6F2", stripe: "#F2A65A", gear: "sweatband" },
];

export const avatarById = (id: string) => avatars.find((a) => a.id === id) ?? avatars[0];

/** Builds the avatar as an SVG data URI so it renders through <Image> on web and native. */
export function avatarSvg(a: CatAvatar, accent = "#D4F084", hot = "#D94B25") {
  const ink = "#1A1C16";
  const wide = a.gear === "chonk" ? 34 : 29;
  const eye = a.fur === "#2E302C" || a.fur === "#3B3550" ? "#F7F6F2" : ink;
  const stripes = a.stripe
    ? `<path d="M50 30v9M43 31l2 8M57 31l-2 8" stroke="${a.stripe}" stroke-width="3" stroke-linecap="round"/>`
    : "";
  const gear: Record<CatAvatar["gear"], string> = {
    crown: `<path d="M34 22l5-12 6 8 5-11 5 11 6-8 5 12z" fill="#F2C14E" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`,
    scar: `<path d="M60 40l8 12M63 41l-3 3M66 45l-3 3" stroke="${hot}" stroke-width="2.5" stroke-linecap="round"/>`,
    shades: `<rect x="30" y="44" width="17" height="9" rx="4" fill="${ink}"/><rect x="53" y="44" width="17" height="9" rx="4" fill="${ink}"/><path d="M47 47h6" stroke="${ink}" stroke-width="2.5"/><path d="M33 46h5" stroke="#ffffff" stroke-width="1.5" opacity=".6"/>`,
    headband: `<path d="M${50 - wide} 35q${wide} -10 ${wide * 2} 0v7q-${wide} -10 -${wide * 2} 0z" fill="${hot}"/>`,
    horns: `<path d="M27 30q-8-12 2-20q-2 10 7 15zM73 30q8-12-2-20q2 10-7 15z" fill="#EDE7D9" stroke="${ink}" stroke-width="2"/><path d="M37 42l9 4M63 42l-9 4" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`,
    chonk: `<ellipse cx="50" cy="66" rx="9" ry="4" fill="#F3A0A0" opacity=".55"/>`,
    headphones: `<path d="M22 50q0-34 28-34t28 34" fill="none" stroke="${ink}" stroke-width="4"/><rect x="16" y="45" width="10" height="17" rx="4" fill="${accent}" stroke="${ink}" stroke-width="2"/><rect x="74" y="45" width="10" height="17" rx="4" fill="${accent}" stroke="${ink}" stroke-width="2"/>`,
    sweatband: `<path d="M${50 - wide} 37q${wide} -9 ${wide * 2} 0v6q-${wide} -9 -${wide * 2} 0z" fill="${accent}" stroke="${ink}" stroke-width="1.5"/><path d="M80 52q6 2 4 8M84 46q5 1 4 6" stroke="#8FB8FF" stroke-width="2" stroke-linecap="round" fill="none"/>`,
  };
  const eyes =
    a.gear === "shades"
      ? ""
      : `<ellipse cx="40" cy="49" rx="3.4" ry="4.4" fill="${eye}"/><ellipse cx="60" cy="49" rx="3.4" ry="4.4" fill="${eye}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<circle cx="50" cy="50" r="50" fill="#20231F"/>
<path d="M${50 - wide + 2} 40l-4-24 17 12zM${50 + wide - 2} 40l4-24-17 12z" fill="${a.fur}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M${50 - wide + 4} 34l-2-12 9 7zM${50 + wide - 4} 34l2-12-9 7z" fill="#F3A0A0"/>
<ellipse cx="50" cy="54" rx="${wide}" ry="${a.gear === "chonk" ? 27 : 25}" fill="${a.fur}" stroke="${ink}" stroke-width="2.5"/>
${stripes}${eyes}
<path d="M47 58h6l-3 3.5z" fill="#E58A8A" stroke="${ink}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M50 61.5q-3 5-7 3M50 61.5q3 5 7 3" stroke="${ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<path d="M${50 - wide - 4} 56l13 2M${50 - wide - 3} 63l12-1M${50 + wide + 4} 56l-13 2M${50 + wide + 3} 63l-12-1" stroke="${eye === ink ? "#6E726B" : "#C9CDC4"}" stroke-width="1.4" stroke-linecap="round"/>
${gear[a.gear]}
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
