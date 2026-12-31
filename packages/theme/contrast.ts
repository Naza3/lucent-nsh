/**
 * Color math & WCAG 2.1 contrast solver for Smooth's dynamic wallpaper-hue theme engine.
 * Pure TypeScript with zero runtime dependencies so it works identically in QuickJS (NSH) and Bun/Node tests.
 */

export interface Rgb {
  /** 0..1 */
  r: number;
  /** 0..1 */
  g: number;
  /** 0..1 */
  b: number;
}

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function normalizeHue(hue: number): number {
  const m = hue % 360;
  return m < 0 ? m + 360 : m;
}

export function hexToRgb(hex: string): Rgb {
  const clean = hex.replace(/^#/, "").trim();
  if (clean.length === 3) {
    const r = Number.parseInt(clean[0] + clean[0], 16) / 255;
    const g = Number.parseInt(clean[1] + clean[1], 16) / 255;
    const b = Number.parseInt(clean[2] + clean[2], 16) / 255;
    return { r, g, b };
  }
  const n = Number.parseInt(clean.slice(0, 6), 16);
  return {
    r: ((n >> 16) & 255) / 255,
    g: ((n >> 8) & 255) / 255,
    b: (n & 255) / 255,
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const q = (c: number) => Math.round(clamp(c, 0, 1) * 255).toString(16).padStart(2, "0");
  return `#${q(r)}${q(g)}${q(b)}`;
}

export function rgbToCss({ r, g, b }: Rgb, alpha = 1): string {
  const R = Math.round(clamp(r, 0, 1) * 255);
  const G = Math.round(clamp(g, 0, 1) * 255);
  const B = Math.round(clamp(b, 0, 1) * 255);
  if (alpha >= 0.999) return `rgb(${R}, ${G}, ${B})`;
  const a = Number(clamp(alpha, 0, 1).toFixed(4));
  return `rgba(${R}, ${G}, ${B}, ${a})`;
}

/** Convert HSL (h: 0..360, s: 0..1, l: 0..1) into sRGB (0..1). */
export function hslToRgb(h: number, s: number, l: number): Rgb {
  const hue = normalizeHue(h) / 360;
  const sat = clamp(s, 0, 1);
  const lig = clamp(l, 0, 1);

  if (sat === 0) return { r: lig, g: lig, b: lig };

  const q = lig < 0.5 ? lig * (1 + sat) : lig + sat - lig * sat;
  const p = 2 * lig - q;
  const hue2rgb = (t: number) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };

  return {
    r: hue2rgb(hue + 1 / 3),
    g: hue2rgb(hue),
    b: hue2rgb(hue - 1 / 3),
  };
}

/** Extract hue (0..360) from a hex or rgb(...) string. */
export function extractHueFromCssColor(color: string): number | null {
  let rgb: Rgb | null = null;
  if (color.startsWith("#")) {
    rgb = hexToRgb(color);
  } else {
    const match = color.match(/rgba?\(\s*(\d+)\s*[,\s]\s*(\d+)\s*[,\s]\s*(\d+)/i);
    if (match) {
      rgb = {
        r: Number(match[1]) / 255,
        g: Number(match[2]) / 255,
        b: Number(match[3]) / 255,
      };
    }
  }
  if (!rgb) return null;
  const max = Math.max(rgb.r, rgb.g, rgb.b);
  const min = Math.min(rgb.r, rgb.g, rgb.b);
  const d = max - min;
  if (d < 1e-4) return null;
  let h = 0;
  if (max === rgb.r) h = ((rgb.g - rgb.b) / d + (rgb.g < rgb.b ? 6 : 0)) * 60;
  else if (max === rgb.g) h = ((rgb.b - rgb.r) / d + 2) * 60;
  else h = ((rgb.r - rgb.g) / d + 4) * 60;
  return normalizeHue(h);
}

export function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  const k = clamp(t, 0, 1);
  return {
    r: a.r + (b.r - a.r) * k,
    g: a.g + (b.g - a.g) * k,
    b: a.b + (b.b - a.b) * k,
  };
}

/** Alpha-composite foreground (fg, alpha) over opaque background (bg). */
export function compositeOver(fg: Rgb, alpha: number, bg: Rgb): Rgb {
  return mixRgb(bg, fg, clamp(alpha, 0, 1));
}

function linearizeChannel(c: number): number {
  const v = clamp(c, 0, 1);
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(rgb: Rgb): number {
  return (
    0.2126 * linearizeChannel(rgb.r) +
    0.7152 * linearizeChannel(rgb.g) +
    0.0722 * linearizeChannel(rgb.b)
  );
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export const RGB_WHITE: Rgb = { r: 1, g: 1, b: 1 };
export const RGB_BLACK: Rgb = { r: 0, g: 0, b: 0 };
