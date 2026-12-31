import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Image } from "nsh";

/** Encode an SVG body into a zero-dependency `data:image/svg+xml` URI rendered natively by NSH `<Image>`. */
export function svgDataUri(body: string, viewBox = "0 0 24 24"): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** Encode a full-color multi-layer Fluent-style SVG icon URI. */
export function colorSvgDataUri(body: string, viewBox = "0 0 32 32"): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const LUCENT_ICONS = {
  search: svgDataUri(`<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>`),
  wifi: svgDataUri(`<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>`),
  bluetooth: svgDataUri(`<polyline points="6.5 6.5 17.5 17.5 12 23 12 1 17.5 6.5 6.5 17.5"/>`),
  headphones: svgDataUri(`<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>`),
  power: svgDataUri(`<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>`),
  sun: svgDataUri(`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`),
  moon: svgDataUri(`<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`),
  volume: svgDataUri(`<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>`),
  bell: svgDataUri(`<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>`),
  target: svgDataUri(`<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>`),
  key: svgDataUri(`<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M19 4l2 2"/>`),
  copy: svgDataUri(`<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`),
  link: svgDataUri(`<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`),
  pin: svgDataUri(`<path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>`),
  trash: svgDataUri(`<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/>`),
  chevronRight: svgDataUri(`<polyline points="9 18 15 12 9 6"/>`),
  chevronLeft: svgDataUri(`<polyline points="15 18 9 12 15 6"/>`),
  chevronDown: svgDataUri(`<polyline points="6 9 12 15 18 9"/>`),
  chevronUp: svgDataUri(`<polyline points="18 15 12 9 6 15"/>`),
  plus: svgDataUri(`<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`),
  close: svgDataUri(`<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`),
  check: svgDataUri(`<polyline points="20 6 9 17 4 12"/>`),
  settings: svgDataUri(`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>`),
  lock: svgDataUri(`<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>`),
  timer: svgDataUri(`<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>`),
  play: svgDataUri(`<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>`),
  pause: svgDataUri(`<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>`),
  prev: svgDataUri(`<rect x="4" y="5" width="2.4" height="14" rx="1" fill="currentColor" stroke="none"/><polygon points="19 6 9 12 19 18 19 6" fill="currentColor" stroke="none"/>`),
  next: svgDataUri(`<rect x="17.6" y="5" width="2.4" height="14" rx="1" fill="currentColor" stroke="none"/><polygon points="5 6 15 12 5 18 5 6" fill="currentColor" stroke="none"/>`),
  cpu: svgDataUri(`<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>`),
  image: svgDataUri(`<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>`),
  pipette: svgDataUri(`<path d="M19 3l2 2-7.5 7.5-3-3L18 2z"/><path d="M10.5 9.5l-6 6V19h3.5l6-6"/>`),
  cast: svgDataUri(`<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>`),
  accessibility: svgDataUri(`<circle cx="12" cy="5" r="1.6"/><path d="M5 9h14M12 9v6m0 0l-3 5m3-5l3 5"/>`),
  globe: svgDataUri(`<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18"/>`),
  startGrid: svgDataUri(`<rect x="3" y="3" width="8" height="8" rx="2.4" fill="currentColor" stroke="none"/><rect x="13" y="3" width="8" height="8" rx="2.4" fill="currentColor" stroke="none"/><rect x="3" y="13" width="8" height="8" rx="2.4" fill="currentColor" stroke="none"/><rect x="13" y="13" width="8" height="8" rx="2.4" fill="currentColor" stroke="none"/>`),
  info: svgDataUri(`<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>`),
  alertTriangle: svgDataUri(`<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`),
  alertCircle: svgDataUri(`<circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>`),
  loader: svgDataUri(`<path d="M21 12a9 9 0 1 1-6.22-8.56"/>`),
  moreHorizontal: svgDataUri(`<circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/>`),
  folder: svgDataUri(`<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>`),
  fileText: svgDataUri(`<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>`),
  externalLink: svgDataUri(`<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>`),
  sliders: svgDataUri(`<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>`),
  layers: svgDataUri(`<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>`),
  sparkles: svgDataUri(`<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 3l.7 1.8L21.5 5.5l-1.8.7L19 8l-.7-1.8-1.8-.7 1.8-.7L19 3z"/>`),
  sidebar: svgDataUri(`<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/>`),
  command: svgDataUri(`<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>`),
  home: svgDataUri(`<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z"/>`),
  bolt: svgDataUri(`<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`),
} as const;

export type LucentIconName = keyof typeof LUCENT_ICONS;

/**
 * Extensible icon input accepted across all `lucent-nsh` components:
 * - Built-in template icon name (`"search"`, `"wifi"`, `"sparkles"`, …)
 * - External SVG / image asset URI (`{ src: "data:image/svg+xml,…", tint?: true }`)
 * - Any custom `JSX.Element` (including `nsh-ui` `<Icon>` or `nsh-icon-lucide` components)
 */
export type IconSource = LucentIconName | { src: string; tint?: boolean } | JSX.Element;

export const FLUENT_APP_ICONS = {
  explorer: colorSvgDataUri(
    `<path d="M4 9.5A2.5 2.5 0 0 1 6.5 7h5.8l2.2 2.4h11A2.5 2.5 0 0 1 28 11.9v11.6A2.5 2.5 0 0 1 25.5 26h-19A2.5 2.5 0 0 1 4 23.5V9.5z" fill="#f5a623"/><rect x="4" y="12.5" width="24" height="13.5" rx="2.5" fill="#ffd766"/><rect x="10" y="21.5" width="12" height="2.4" rx="1.2" fill="#2563eb"/>`,
  ),
  notepad: colorSvgDataUri(
    `<rect x="6" y="6" width="20" height="22" rx="3" fill="#269fe0"/><rect x="8.5" y="4" width="3" height="4.5" rx="1.2" fill="#0f5c8f"/><rect x="14.5" y="4" width="3" height="4.5" rx="1.2" fill="#0f5c8f"/><rect x="20.5" y="4" width="3" height="4.5" rx="1.2" fill="#0f5c8f"/><rect x="10" y="13" width="12" height="2" rx="1" fill="#e6f7ff"/><rect x="10" y="17.5" width="12" height="2" rx="1" fill="#e6f7ff"/><rect x="10" y="22" width="8" height="2" rx="1" fill="#e6f7ff"/>`,
  ),
  calculator: colorSvgDataUri(
    `<rect x="6" y="4" width="20" height="24" rx="3.5" fill="#94a3b8"/><rect x="9" y="7" width="14" height="5" rx="1.4" fill="#1e293b"/><rect x="9" y="14.5" width="3.8" height="3.2" rx="1" fill="#f1f5f9"/><rect x="14.1" y="14.5" width="3.8" height="3.2" rx="1" fill="#f1f5f9"/><rect x="19.2" y="14.5" width="3.8" height="3.2" rx="1" fill="#f1f5f9"/><rect x="9" y="19" width="3.8" height="3.2" rx="1" fill="#f1f5f9"/><rect x="14.1" y="19" width="3.8" height="3.2" rx="1" fill="#f1f5f9"/><rect x="19.2" y="19" width="3.8" height="6.8" rx="1.2" fill="#38bdf8"/><rect x="9" y="23.2" width="8.9" height="2.6" rx="1" fill="#f1f5f9"/>`,
  ),
  paint: colorSvgDataUri(
    `<path d="M16 5C9.9 5 5 9.8 5 15.8c0 5.5 4.2 10.2 10 10.2 1.8 0 3-1.2 3-2.6 0-.7-.3-1.3-.6-1.8-.3-.5-.1-1.3.7-1.3h2.1c3.8 0 6.8-2.6 6.8-6.4C27 8.9 22 5 16 5z" fill="#3b82f6"/><circle cx="11" cy="14" r="2.2" fill="#fb7185"/><circle cx="15" cy="10.2" r="2.2" fill="#fde047"/><circle cx="20.2" cy="11.4" r="2.2" fill="#4ade80"/><circle cx="22.2" cy="16" r="2" fill="#c084fc"/>`,
  ),
  terminal: colorSvgDataUri(
    `<rect x="4" y="6" width="24" height="20" rx="3.5" fill="#27272a" stroke="#52525b" stroke-width="1"/><rect x="4" y="6" width="24" height="5" rx="2.5" fill="#3f3f46"/><polyline points="9.5,15 13.5,18.2 9.5,21.4" fill="none" stroke="#f8fafc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><line x1="15.5" y1="21.4" x2="21.5" y2="21.4" stroke="#a1a1aa" stroke-width="2.2" stroke-linecap="round"/>`,
  ),
  edge: colorSvgDataUri(
    `<circle cx="16" cy="16" r="11" fill="#0284c7"/><path d="M6.5 14.5C8 8.5 14 5 20.5 6.8c4.6 1.3 6.5 5.2 6.2 8.2-.4 3.4-3.7 4.4-6.4 3.6 1.4-2.5-.4-6.2-4.2-6.2-4 0-6.2 3.3-5.6 6.8.5 3.1 3.7 5.3 7.8 5.3 2.5 0 4.5-.7 6-1.7-2 2.9-5.4 4.4-9.2 4.1-6-.5-10-5.8-8.6-12.4z" fill="#38bdf8"/>`,
  ),
  notes: colorSvgDataUri(
    `<rect x="5" y="5" width="22" height="22" rx="6" fill="#44444f"/><path d="M12 22V10l8 12V10" fill="none" stroke="#f4f4f8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  ),
  settings: colorSvgDataUri(
    `<path d="M13.5 5h5l.8 3.1 2.7 1.5 3-1 2.5 4.3-2.3 2.2v3l2.3 2.2-2.5 4.3-3-1-2.7 1.5L18.5 27h-5l-.8-3.1-2.7-1.5-3 1-2.5-4.3 2.3-2.2v-3L4.5 12.7 7 8.4l3 1 2.7-1.5z" fill="#64748b"/><circle cx="16" cy="16" r="4.6" fill="#38bdf8"/>`,
  ),
} as const;

export type FluentAppIconName = keyof typeof FLUENT_APP_ICONS;

export interface LucentIconProps {
  name: LucentIconName;
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
}

/** Monochrome template SVG icon tinted reactively via NSH's `tintColor`. */
export function LucentIcon(props: LucentIconProps): JSX.Element {
  return (
    <Image
      src={LUCENT_ICONS[props.name]}
      accessibilityElementsHidden
      style={[
        {
          width: props.size ?? 16,
          height: props.size ?? 16,
          tintColor: props.color,
        },
        props.style,
      ]}
    />
  );
}

export interface RenderIconProps {
  icon: IconSource;
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Fully reactive universal icon renderer supporting built-in `LucentIconName`,
 * custom `{ src, tint? }` SVG/asset URIs, or arbitrary `JSX.Element` nodes
 * (including `nsh-ui` `<Icon>` and `nsh-icon-*` icons).
 */
export function RenderIcon(props: RenderIconProps): JSX.Element {
  return (
    <>
      {(() => {
        const icon = props.icon;
        const size = props.size ?? 16;
        if (typeof icon === "string") {
          return (
            <LucentIcon
              name={icon as LucentIconName}
              size={size}
              color={props.color}
              style={props.style}
            />
          );
        }
        if (icon && typeof icon === "object" && "src" in icon && typeof icon.src === "string") {
          const tint = icon.tint !== false ? props.color : undefined;
          return (
            <Image
              src={icon.src}
              accessibilityElementsHidden
              style={[{ width: size, height: size, tintColor: tint }, props.style]}
            />
          );
        }
        return icon as JSX.Element;
      })()}
    </>
  );
}

export interface AppIconProps {
  app: FluentAppIconName;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Colorful Fluent-style app icon rendered from pure vector SVG data URI. */
export function AppIcon(props: AppIconProps): JSX.Element {
  return (
    <Image
      src={FLUENT_APP_ICONS[props.app]}
      accessibilityElementsHidden
      style={[
        {
          width: props.size ?? 24,
          height: props.size ?? 24,
        },
        props.style,
      ]}
    />
  );
}
