// Colour scale of a white-label board from one brand colour, with WCAG AA contrast where text sits on it:
// brand-700/800 carry white text, brand-500/300 carry dark text, brand-50/100 are tints behind dark text.

type RGB = [number, number, number];
const hexToRgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const rgbToHex = (c: RGB) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB;

export function luminance(hex: string): number {
  const c = hexToRgb(hex).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];
const NIGHT = "#070b14";

/** Darkens (or keeps) until white text reaches 4.5:1. */
function forWhiteText(c: RGB): string {
  for (let t = 0; t <= 1; t += 0.05) {
    const hex = rgbToHex(mix(c, BLACK, t));
    if (contrast(hex, "#ffffff") >= 4.5) return hex;
  }
  return "#000000";
}
/** Lightens (or keeps) until dark text reaches 4.5:1. */
function forDarkText(c: RGB): string {
  for (let t = 0; t <= 1; t += 0.05) {
    const hex = rgbToHex(mix(c, WHITE, t));
    if (contrast(hex, NIGHT) >= 4.5) return hex;
  }
  return "#ffffff";
}

export function boardTheme(brand: string | null): Record<string, string> {
  if (!brand || !/^#[0-9a-f]{6}$/i.test(brand)) return {};
  const c = hexToRgb(brand);
  const strong = forWhiteText(c);
  const strongRgb = hexToRgb(strong);
  const light = forDarkText(c);
  return {
    "--color-brand-50": rgbToHex(mix(c, WHITE, 0.93)),
    "--color-brand-100": rgbToHex(mix(c, WHITE, 0.82)),
    "--color-brand-300": forDarkText(mix(c, WHITE, 0.45)),
    "--color-brand-500": light,
    "--color-brand-700": strong,
    "--color-brand-800": rgbToHex(mix(strongRgb, BLACK, 0.18)),
    "--color-accent-500": light,
    "--color-accent-700": strong,
    "--color-accent-50": rgbToHex(mix(c, WHITE, 0.93)),
    "--board-glow": `rgb(${c.join(" ")} / 0.35)`,
  };
}
