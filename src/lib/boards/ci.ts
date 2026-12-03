// Corporate identity of a white-label board (0036). Only fonts we host ourselves (no Google request).

export const HEADING_FONTS = {
  default: { label: "Plus Jakarta Sans (recrewted)", css: null },
  playfair: { label: "Playfair Display", css: '"Playfair Display Variable", Georgia, serif' },
  lato: { label: "Lato", css: '"Lato", ui-sans-serif, system-ui, sans-serif' },
} as const;
export const BODY_FONTS = {
  default: { label: "Inter (recrewted)", css: null },
  lato: { label: "Lato", css: '"Lato", ui-sans-serif, system-ui, sans-serif' },
} as const;

export type BoardCi = {
  headingFont: keyof typeof HEADING_FONTS;
  bodyFont: keyof typeof BODY_FONTS;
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

/** CSS variables for fonts, corners and dark surfaces. */
export function ciVars(ci: BoardCi): Record<string, string> {
  const v: Record<string, string> = {};
  const h = HEADING_FONTS[ci.headingFont].css;
  const b = BODY_FONTS[ci.bodyFont].css;
  if (h) v["--font-display"] = h;
  if (b) v["--font-sans"] = b;
  if (ci.night) {
    v["--color-night"] = ci.night;
    v["--color-night-800"] = mixHex(ci.night, "#ffffff", 0.08);
    v["--color-night-700"] = mixHex(ci.night, "#ffffff", 0.16);
  }
  if (ci.square) for (const k of ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"]) v[`--radius-${k}`] = "0px";
  return v;
}
