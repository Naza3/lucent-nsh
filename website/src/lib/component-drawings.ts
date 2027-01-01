/**
 * Dedicated 1:1 visual miniature artwork for every component in `COMPONENT_CATALOG`.
 * Build-time invariant: every single catalog slug MUST have a bespoke visual entry here;
 * generic fallback placeholders are strictly forbidden.
 */
import { COMPONENT_CATALOG } from "../../../scripts/catalog.ts";

export const COMPONENT_DRAWINGS: Record<string, string> = {
  "lucent-provider": `
    <div class="lucent-glass-card w-48 p-2.5 space-y-2">
      <div class="flex items-center justify-between">
        <span class="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold">
          <span class="h-3 w-3 rounded-full" style="background: conic-gradient(#8b5cf6, #06b6d4, #10b981, #f59e0b, #ec4899, #8b5cf6);"></span>
          setTheme()
        </span>
        <span class="rounded-full px-1.5 py-0.5 text-[9px] font-mono" style="background: var(--primary); color: var(--primary-foreground);">360°</span>
      </div>
      <div class="grid grid-cols-3 gap-1">
        <span class="h-4 rounded-md" style="background: var(--primary);"></span>
        <span class="h-4 rounded-md border" style="background: var(--secondary); border-color: var(--border);"></span>
        <span class="h-4 rounded-md border" style="background: var(--accent); border-color: var(--border);"></span>
      </div>
    </div>`,

  "glass-surface": `
    <div class="lucent-glass-card w-48 p-2.5 space-y-1.5">
      <div class="flex items-center justify-between text-[9px] font-mono opacity-80">
        <span>Depth 0 · Blur</span>
        <span style="color: var(--primary);">1px Rim</span>
      </div>
      <div class="lucent-nested px-2.5 py-2 flex items-center justify-between">
        <span class="text-[9px] font-mono opacity-75">Depth 1 · Nested</span>
        <span class="h-2 w-2 rounded-full" style="background: var(--primary);"></span>
      </div>
    </div>`,

  "use-glass-style": `
    <div class="lucent-glass-card w-48 p-2.5 space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-[10px] font-mono font-semibold">&lt;DialogContent /&gt;</span>
        <span class="rounded px-1.5 py-0.5 text-[8px] font-mono" style="background: var(--primary); color: var(--primary-foreground);">nsh-ui</span>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="h-5 flex-1 rounded-md text-[9px] font-mono flex items-center justify-center" style="background: var(--secondary); color: var(--foreground);">style={glass().style}</span>
      </div>
    </div>`,

  "lucent-theme-scope": `
    <div class="flex items-stretch gap-2 w-48">
      <div class="lucent-glass-card flex-1 p-2 space-y-1.5">
        <span class="text-[9px] font-mono opacity-75 block">Root</span>
        <span class="block h-3.5 rounded-full" style="background: var(--primary);"></span>
      </div>
      <div class="rounded-xl border p-2 flex-1 space-y-1.5" style="border-color: rgba(245,158,11,0.45); background: rgba(245,158,11,0.16); backdrop-filter: blur(14px);">
        <span class="text-[9px] font-mono block" style="color: #fbbf24;">34° Scope</span>
        <span class="block h-3.5 rounded-full" style="background: #f59e0b;"></span>
      </div>
    </div>`,

  "context-tint-card": `
    <div class="lucent-glass-card w-48 p-2 grid grid-cols-3 gap-1.5">
      <div class="rounded-lg p-2 border space-y-1" style="background: rgba(245,158,11,0.22); border-color: rgba(245,158,11,0.4);">
        <span class="block h-2 w-2 rounded-full" style="background:#f59e0b;"></span>
        <span class="block h-1.5 rounded-full opacity-70" style="background:var(--foreground);"></span>
      </div>
      <div class="rounded-lg p-2 border space-y-1" style="background: rgba(16,185,129,0.22); border-color: rgba(16,185,129,0.4);">
        <span class="block h-2 w-2 rounded-full" style="background:#10b981;"></span>
        <span class="block h-1.5 rounded-full opacity-70" style="background:var(--foreground);"></span>
      </div>
      <div class="rounded-lg p-2 border space-y-1" style="background: rgba(236,72,153,0.22); border-color: rgba(236,72,153,0.4);">
        <span class="block h-2 w-2 rounded-full" style="background:#ec4899;"></span>
        <span class="block h-1.5 rounded-full opacity-70" style="background:var(--foreground);"></span>
      </div>
    </div>`,

  "lucent-window": `
    <div class="w-48 rounded-xl border border-dashed p-1.5" style="border-color: var(--border);">
      <div class="lucent-glass-card p-2 space-y-1.5">
        <div class="flex items-center gap-1">
          <span class="h-1.5 w-1.5 rounded-full" style="background:#ef4444;"></span>
          <span class="h-1.5 w-1.5 rounded-full" style="background:#f59e0b;"></span>
          <span class="h-1.5 w-1.5 rounded-full" style="background:#22c55e;"></span>
          <span class="ml-auto text-[8px] font-mono opacity-65">box-none</span>
        </div>
        <div class="lucent-nested h-6 flex items-center justify-center text-[9px] font-mono opacity-75">Frameless Glass</div>
      </div>
    </div>`,

  "backdrop-wallpaper": `
    <div class="relative w-48 h-20 rounded-xl overflow-hidden border flex items-center justify-center" style="border-color: var(--border); background: radial-gradient(circle at 22% 30%, color-mix(in srgb, var(--primary) 75%, transparent), transparent 55%), radial-gradient(circle at 78% 72%, color-mix(in srgb, var(--chart-2) 70%, transparent), transparent 55%), var(--background);">
      <div class="lucent-glass-island px-3 py-1 text-[9px] font-mono">Diffuse Mesh</div>
    </div>`,

  "spotlight-card": `
    <div class="lucent-glass-card lucent-spotlight w-48 p-3 space-y-1.5 relative overflow-hidden">
      <span class="pointer-events-none absolute -top-3 right-3 h-14 w-14 rounded-full blur-md opacity-60" style="background: var(--primary);"></span>
      <div class="text-[10px] font-mono font-semibold relative">Spotlight Glare</div>
      <div class="h-1.5 w-28 rounded-full opacity-45 relative" style="background: var(--foreground);"></div>
    </div>`,

  "border-beam": `
    <div class="lucent-beam-shell w-44">
      <div class="lucent-beam-inner px-3.5 py-2.5 text-center text-[10px] font-mono">
        BorderBeam · 30Hz
      </div>
    </div>`,

  "aurora-backdrop": `
    <div class="relative w-48 h-20 rounded-xl overflow-hidden border flex items-center justify-center" style="border-color: var(--border); background: linear-gradient(125deg, color-mix(in srgb, var(--primary) 50%, var(--background)), color-mix(in srgb, var(--chart-2) 42%, var(--background)), color-mix(in srgb, var(--chart-3) 38%, var(--background)));">
      <div class="lucent-glass-island px-3 py-1 text-[9px] font-mono">Aurora · 15Hz</div>
    </div>`,

  "tactile": `
    <div class="relative flex items-center justify-center">
      <span class="absolute h-14 w-36 rounded-full border opacity-35" style="border-color: var(--primary);"></span>
      <div class="lucent-glass-island px-4 py-1.5 text-[10px] font-mono font-semibold scale-95 flex items-center gap-1.5">
        <span class="h-2 w-2 rounded-full" style="background: var(--primary);"></span>
        scale(0.94)
      </div>
    </div>`,

  "island-bar": `
    <div class="flex items-center gap-1.5">
      <div class="lucent-glass-island px-2.5 py-1.5 flex items-center gap-1.5 text-[9px] font-mono">
        <span class="h-2 w-2 rounded-full" style="background: var(--primary);"></span>
        <span>Desk</span>
      </div>
      <div class="lucent-glass-island px-2.5 py-1.5 text-[9px] font-mono font-semibold">14:28</div>
      <div class="lucent-glass-island h-7 w-7 flex items-center justify-center">
        <span class="h-3 w-3 rounded-full border-2" style="border-color: var(--primary);"></span>
      </div>
    </div>`,

  "dynamic-pill": `
    <div class="flex flex-col items-center gap-1.5 w-44">
      <div class="lucent-glass-island px-3 py-1 flex items-center gap-1.5 text-[9px] font-mono">
        <span class="h-1.5 w-1.5 rounded-full" style="background: var(--primary);"></span>
        <span>Build 84%</span>
      </div>
      <div class="lucent-glass-card w-full px-3 py-2 flex items-center justify-between text-[9px] font-mono opacity-85">
        <span>sharedBounds</span>
        <span style="color: var(--primary);">↕ morph</span>
      </div>
    </div>`,

  "dock-bar": `
    <div class="lucent-glass-island px-3 py-2 flex items-end gap-2">
      <span class="flex flex-col items-center gap-0.5"><span class="h-5 w-5 rounded-md" style="background:#f59e0b;"></span><span class="h-1 w-1 rounded-full" style="background:var(--foreground);"></span></span>
      <span class="flex flex-col items-center gap-0.5"><span class="h-5 w-5 rounded-md" style="background:#269fe0;"></span><span class="h-1 w-1 rounded-full" style="background:var(--foreground);"></span></span>
      <span class="flex flex-col items-center gap-0.5 -translate-y-1"><span class="h-7 w-7 rounded-lg shadow" style="background:var(--primary);"></span><span class="h-1 w-2.5 rounded-full" style="background:var(--primary);"></span></span>
      <span class="flex flex-col items-center gap-0.5"><span class="h-5 w-5 rounded-md" style="background:#27272a;"></span><span class="h-1 w-1 rounded-full opacity-50" style="background:var(--foreground);"></span></span>
      <span class="flex flex-col items-center gap-0.5"><span class="h-5 w-5 rounded-md" style="background:#3b82f6;"></span><span class="h-1 w-1 rounded-full opacity-0"></span></span>
    </div>`,

  "floating-toolbar": `
    <div class="lucent-glass-island px-2 py-1.5 flex items-center gap-1 text-[9px] font-mono">
      <span class="rounded-full px-2 py-0.5 font-semibold" style="background: var(--primary); color: var(--primary-foreground);">Enhance</span>
      <span class="px-1.5 opacity-75">Glass</span>
      <span class="h-3 w-px opacity-30" style="background: var(--foreground);"></span>
      <span class="px-1.5 opacity-75">⌘E</span>
    </div>`,

  "glass-sidebar": `
    <div class="flex gap-1.5 w-48 h-20">
      <div class="lucent-glass-card w-18 p-2 space-y-1.5">
        <div class="h-3 rounded-md px-1.5 flex items-center" style="background: var(--primary);"><span class="h-1 w-6 rounded-full" style="background: var(--primary-foreground);"></span></div>
        <div class="h-1.5 w-10 rounded-full opacity-45" style="background: var(--foreground);"></div>
        <div class="h-1.5 w-8 rounded-full opacity-35" style="background: var(--foreground);"></div>
      </div>
      <div class="lucent-nested flex-1 p-2.5 space-y-1.5">
        <div class="h-2 w-16 rounded-full opacity-70" style="background: var(--foreground);"></div>
        <div class="h-1.5 w-20 rounded-full opacity-35" style="background: var(--foreground);"></div>
        <div class="h-1.5 w-14 rounded-full opacity-35" style="background: var(--foreground);"></div>
      </div>
    </div>`,

  "quick-tile": `
    <div class="grid grid-cols-2 gap-1.5 w-44">
      <div class="rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-[9px] font-semibold" style="background: var(--primary); color: var(--primary-foreground);">
        <span class="h-2.5 w-2.5 rounded-full bg-white/30"></span><span>Wi-Fi</span>
      </div>
      <div class="lucent-nested px-2.5 py-2 flex items-center gap-1.5 text-[9px] opacity-80">
        <span class="h-2.5 w-2.5 rounded-full opacity-40" style="background: var(--foreground);"></span><span>BT</span>
      </div>
      <div class="rounded-xl px-2 py-1.5 text-center text-[9px] font-semibold" style="background: var(--primary); color: var(--primary-foreground);">Quiet</div>
      <div class="lucent-nested px-2 py-1.5 text-center text-[9px] opacity-75">Focus</div>
    </div>`,

  "pill-slider": `
    <div class="w-44 space-y-1.5">
      <div class="lucent-glass-island h-7 p-1 flex items-center">
        <div class="h-full w-3/4 rounded-full flex items-center justify-between px-2 text-[9px] font-mono font-semibold" style="background: var(--primary); color: var(--primary-foreground);">
          <span>☀</span><span>74%</span>
        </div>
      </div>
      <div class="lucent-glass-island h-5 p-0.5 flex items-center">
        <div class="h-full w-1/2 rounded-full" style="background: color-mix(in srgb, var(--primary) 75%, transparent);"></div>
      </div>
    </div>`,

  "telemetry": `
    <div class="lucent-glass-card px-3.5 py-2.5 flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="13" fill="none" stroke="var(--lucent-track)" stroke-width="3.5" />
        <circle cx="18" cy="18" r="13" fill="none" stroke="var(--primary)" stroke-width="3.5" stroke-dasharray="58 82" stroke-linecap="round" transform="rotate(-90 18 18)" />
        <circle cx="18" cy="18" r="8" fill="none" stroke="var(--chart-2)" stroke-width="2.5" stroke-dasharray="28 50" stroke-linecap="round" transform="rotate(-90 18 18)" />
      </svg>
      <svg width="50" height="22" viewBox="0 0 56 24" aria-hidden="true">
        <polyline points="2,18 12,14 22,16 32,7 42,11 54,4" fill="none" stroke="var(--primary)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <div class="grid grid-cols-4 gap-0.5">
        <span class="h-2 w-2 rounded-xs opacity-35" style="background: var(--primary);"></span>
        <span class="h-2 w-2 rounded-xs opacity-75" style="background: var(--primary);"></span>
        <span class="h-2 w-2 rounded-xs" style="background: var(--primary);"></span>
        <span class="h-2 w-2 rounded-xs opacity-55" style="background: var(--primary);"></span>
      </div>
    </div>`,

  "media-card": `
    <div class="w-48 rounded-xl border p-2.5 space-y-2" style="border-color: rgba(245,158,11,0.38); background: linear-gradient(135deg, rgba(245,158,11,0.22), color-mix(in srgb, var(--card) 75%, transparent)); backdrop-filter: blur(14px);">
      <div class="flex items-center gap-2">
        <span class="h-8 w-8 rounded-lg shrink-0" style="background: linear-gradient(135deg, #f59e0b, #ea580c);"></span>
        <div class="min-w-0 flex-1 space-y-1">
          <div class="h-2 w-20 rounded-full opacity-85" style="background: var(--foreground);"></div>
          <div class="h-1.5 w-14 rounded-full opacity-50" style="background: var(--foreground);"></div>
        </div>
        <span class="h-5 w-5 rounded-full flex items-center justify-center text-[8px]" style="background: #f59e0b; color: #111;">▶</span>
      </div>
      <div class="h-1 rounded-full overflow-hidden" style="background: var(--lucent-track);"><div class="h-full w-3/5 rounded-full" style="background: #f59e0b;"></div></div>
    </div>`,

  "keycap-bar": `
    <div class="lucent-glass-card px-3 py-2 flex items-center gap-2 text-[9px] font-mono">
      <span class="inline-flex items-center gap-1"><kbd class="rounded border px-1 py-0.5 text-[8px]" style="border-color: var(--border); background: var(--secondary);">Enter</kbd><span class="opacity-75">Paste</span></span>
      <span class="inline-flex items-center gap-1"><kbd class="rounded border px-1 py-0.5 text-[8px]" style="border-color: var(--border); background: var(--secondary);">Esc</kbd><span class="opacity-75">Close</span></span>
    </div>`,

  "week-calendar": `
    <div class="lucent-glass-card w-48 p-2.5 space-y-2">
      <div class="grid grid-cols-7 gap-0.5 text-center text-[8px] font-mono">
        <span class="py-0.5 opacity-60">12</span>
        <span class="py-0.5 opacity-60">13</span>
        <span class="py-0.5 opacity-60">14</span>
        <span class="py-0.5 rounded-md font-bold" style="background: var(--primary); color: var(--primary-foreground);">15</span>
        <span class="py-0.5 opacity-60">16</span>
        <span class="py-0.5 opacity-60">17</span>
        <span class="py-0.5 opacity-60">18</span>
      </div>
      <div class="lucent-nested px-2 py-1 flex items-center gap-1.5 text-[8px] font-mono">
        <span class="h-3 w-0.5 rounded-full" style="background: var(--primary);"></span>
        <span>14:00 Review</span>
      </div>
    </div>`,

  "quick-settings-panel": `
    <div class="lucent-glass-card w-44 p-2 space-y-1.5">
      <div class="grid grid-cols-2 gap-1">
        <span class="h-5 rounded-lg" style="background: var(--primary);"></span>
        <span class="h-5 rounded-lg lucent-nested"></span>
      </div>
      <div class="h-3.5 rounded-full overflow-hidden lucent-nested"><div class="h-full w-2/3 rounded-full" style="background: var(--primary);"></div></div>
      <div class="grid grid-cols-4 gap-1">
        <span class="h-4 rounded-md" style="background: var(--primary);"></span>
        <span class="h-4 rounded-md lucent-nested"></span>
        <span class="h-4 rounded-md lucent-nested"></span>
        <span class="h-4 rounded-md lucent-nested"></span>
      </div>
    </div>`,

  "launcher-palette": `
    <div class="lucent-glass-card w-48 p-2 space-y-1.5">
      <div class="lucent-nested px-2 py-1 flex items-center justify-between text-[8px] font-mono">
        <span>128 * 3</span>
        <span class="font-semibold" style="color: var(--primary);">= 384</span>
      </div>
      <div class="grid grid-cols-4 gap-1">
        <span class="h-5 rounded-md" style="background:#f59e0b;"></span>
        <span class="h-5 rounded-md" style="background:#269fe0;"></span>
        <span class="h-5 rounded-md" style="background:#27272a;"></span>
        <span class="h-5 rounded-md" style="background:#3b82f6;"></span>
      </div>
    </div>`,

  "home-hub": `
    <div class="lucent-glass-card w-48 p-2 space-y-1.5">
      <div class="flex items-center justify-between text-[9px] font-mono">
        <span class="font-semibold">14:28</span>
        <span class="rounded-full px-1.5 text-[8px]" style="background: var(--primary); color: var(--primary-foreground);">Ada</span>
      </div>
      <div class="grid grid-cols-2 gap-1.5">
        <div class="lucent-nested p-1.5 space-y-1">
          <span class="block h-1.5 w-10 rounded-full opacity-70" style="background: var(--foreground);"></span>
          <span class="block h-1.5 w-12 rounded-full opacity-35" style="background: var(--foreground);"></span>
        </div>
        <div class="lucent-nested p-1.5 space-y-1">
          <span class="block h-1.5 w-8 rounded-full" style="background: var(--primary);"></span>
          <span class="block h-1.5 w-11 rounded-full opacity-35" style="background: var(--foreground);"></span>
        </div>
      </div>
    </div>`,

  "clipboard-split": `
    <div class="lucent-glass-card w-48 h-20 p-1.5 flex gap-1.5">
      <div class="w-18 space-y-1">
        <div class="h-3.5 rounded px-1 flex items-center text-[7px] font-mono" style="background: var(--primary); color: var(--primary-foreground);">Clip #1</div>
        <div class="h-3 rounded lucent-nested"></div>
        <div class="h-3 rounded lucent-nested"></div>
      </div>
      <div class="lucent-nested flex-1 p-1.5 flex flex-col justify-between">
        <span class="h-1.5 w-14 rounded-full opacity-70" style="background: var(--foreground);"></span>
        <span class="h-3.5 rounded-md w-10 self-end" style="background: var(--primary);"></span>
      </div>
    </div>`,
};

// Build-time invariant: guarantee 100% 1:1 coverage with zero generic fallbacks.
for (const entry of COMPONENT_CATALOG) {
  if (!COMPONENT_DRAWINGS[entry.slug]) {
    throw new Error(`component-drawings.ts: missing dedicated 1:1 drawing for "${entry.slug}"`);
  }
}
