// Corporate identity of a white-label board (0036). Only fonts we host ourselves (no Google request).

export const HEADING_FONTS = {
  default: { label: "Plus Jakarta Sans (recrewted)", css: null },
  playfair: { label: "Playfair Display", css: '"Playfair Display Variable", Georgia, serif' },
  lato: { label: "Lato", css: '"Lato", ui-sans-serif, system-ui, sans-serif' },
  jost: { label: "Jost", css: '"Jost", "Century Gothic", Futura, ui-sans-serif, system-ui, sans-serif' },
} as const;
export const BODY_FONTS = {
  default: { label: "Inter (recrewted)", css: null },
  lato: { label: "Lato", css: '"Lato", ui-sans-serif, system-ui, sans-serif' },
  dmsans: { label: "DM Sans", css: '"DM Sans", "Helvetica Neue", Arial, sans-serif' },
} as const;
/** Font for highlighted words in headings (*word* in the headline). */
export const ACCENT_FONTS = {
  none: { label: "Wie die Überschrift", css: null },
  prata: { label: "Prata (Serif)", css: '"Prata", Didot, "Bodoni 72", Georgia, serif' },
  playfair: { label: "Playfair Display (Serif)", css: '"Playfair Display Variable", Georgia, serif' },
} as const;

export type BoardCi = {
  headingFont: keyof typeof HEADING_FONTS;
  bodyFont: keyof typeof BODY_FONTS;
  accentFont: keyof typeof ACCENT_FONTS;
  /** Headings in light uppercase with wide letter spacing. */
  caps: boolean;
  /** Light pages: hero, footer and info boxes on the page colour instead of dark surfaces. */
  light: boolean;
  /** Page background and text colour (light pages). */
  canvas: string | null;
  ink: string | null;
  /** Square corners on cards, buttons and fields. */
  square: boolean;
  /** Colour of dark surfaces (hero, footer), e.g. navy. */
  night: string | null;
  /** Light header bar (for logos made for light backgrounds). */
  lightHeader: boolean;
  /** Logo version for dark surfaces (footer, dark header). */
  logoOnDark: string | null;
};

const HEX = /^#[0-9a-fA-F]{6}$/;
const URL_RE = /^(https:\/\/|\/)[^\s]{1,400}$/;

export function parseCi(raw: unknown): BoardCi {
  const o = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const pick = <T extends string>(v: unknown, keys: readonly T[], d: T): T => (typeof v === "string" && (keys as readonly string[]).includes(v) ? (v as T) : d);
  return {
    headingFont: pick(o.headingFont, Object.keys(HEADING_FONTS) as (keyof typeof HEADING_FONTS)[], "default"),
    bodyFont: pick(o.bodyFont, Object.keys(BODY_FONTS) as (keyof typeof BODY_FONTS)[], "default"),
    accentFont: pick(o.accentFont, Object.keys(ACCENT_FONTS) as (keyof typeof ACCENT_FONTS)[], "none"),
    caps: o.caps === true,
    light: o.light === true,
    canvas: typeof o.canvas === "string" && HEX.test(o.canvas) ? o.canvas : null,
    ink: typeof o.ink === "string" && HEX.test(o.ink) ? o.ink : null,
    square: o.square === true,
    night: typeof o.night === "string" && HEX.test(o.night) ? o.night : null,
    lightHeader: o.lightHeader === true,
    logoOnDark: typeof o.logoOnDark === "string" && URL_RE.test(o.logoOnDark) ? o.logoOnDark : null,
  };
}

export function ciFromForm(form: FormData): BoardCi {
  return parseCi({
    headingFont: form.get("ciHeadingFont"),
    bodyFont: form.get("ciBodyFont"),
    accentFont: form.get("ciAccentFont"),
    caps: form.get("ciCaps") === "on",
    light: form.get("ciLight") === "on",
    canvas: String(form.get("ciCanvas") ?? "").trim() || null,
    ink: String(form.get("ciInk") ?? "").trim() || null,
    square: form.get("ciSquare") === "on",
    night: String(form.get("ciNight") ?? "").trim() || null,
    lightHeader: form.get("ciLightHeader") === "on",
    logoOnDark: String(form.get("ciLogoOnDark") ?? "").trim() || null,
  });
}

const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};

/** CSS variables for fonts, page colours, corners and dark surfaces. */
export function ciVars(ci: BoardCi): Record<string, string> {
  const v: Record<string, string> = {};
  const h = HEADING_FONTS[ci.headingFont].css;
  const b = BODY_FONTS[ci.bodyFont].css;
  if (h) v["--font-display"] = h;
  if (b) v["--font-sans"] = b;
  const a = ACCENT_FONTS[ci.accentFont].css;
  if (a) v["--font-accent"] = a;
  if (ci.canvas) v["--color-canvas"] = ci.canvas;
  if (ci.ink) {
    v["--color-ink"] = ci.ink;
    // Secondary text: the ink lightened towards the page colour, still above 4.5:1.
    v["--color-muted"] = mixHex(ci.ink, ci.canvas ?? "#f6f5f3", 0.35);
  }
  if (ci.night) {
    v["--color-night"] = ci.night;
    v["--color-night-800"] = mixHex(ci.night, "#ffffff", 0.08);
    v["--color-night-700"] = mixHex(ci.night, "#ffffff", 0.16);
  }
  if (ci.square) for (const k of ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"]) v[`--radius-${k}`] = "0px";
  return v;
}

/** Class names on the board wrapper for the CI switches handled in CSS. */
export function ciClasses(ci: BoardCi): string {
  return ["board", ci.square && "square", ci.caps && "caps", ci.light && "light"].filter(Boolean).join(" ");
}
