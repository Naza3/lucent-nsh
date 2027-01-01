# Lucent NSH — Glass Material Matrix, Unified Theme Schema & MCP Reference

## Cross-Platform Material Resolution (`packages/glass/material-resolver.ts`)

| Platform & OS Version | `behind-window` / `island` | `floating` (in-app) | `popover` | Nested inside `<GlassSurface>` |
| :--- | :--- | :--- | :--- | :--- |
| **macOS 26+ / iOS 26+** | Apple Liquid Glass (`regular` / `clear`) | Apple Liquid Glass (`regular` / `clear`) | Apple Liquid Glass | `nested` card (no double blur) |
| **macOS 14–25** | `NSVisualEffectView` (`hudWindow`, `behindWindow`) | `backdropFilter: blur(blurPx) saturate(saturate)` | `backdropFilter` | `nested` card |
| **Windows 11 (22000+)** | `HostBackdropBrush` (`windows.backdrop.material = "blur"`) | `backdropFilter` | Near-opaque `0.95` (prevents Win32 repaint ghosting) | `nested` card |
| **Android 13+ (API 33+)** | NSH Refractive Liquid Glass | NSH Refractive Liquid Glass | Liquid Glass | `nested` card |
| **Android 12 (API 31–32)** | `backdropFilter` | `backdropFilter` | `backdropFilter` | `nested` card |
| **Linux / Windows 10** | Crisp opaque tinted surface + specular border | Crisp opaque tinted surface | Opaque surface | `nested` card |
| **Web / GPUI** | `backdropFilter: blur(blurPx) saturate(saturate)` | `backdropFilter` | `backdropFilter` | `nested` card |
| **`surfaceStyle: "contrast"`** | High-contrast solid + `1.5px` crisp border (WCAG AAA) | High-contrast solid | High-contrast solid | High-contrast solid |

## Unified `theme.json` (`LucentThemeFile`)

```json
{
  "$schema": "https://naza3.github.io/lucent-nsh/r/schema.json",
  "name": "Lucent Aurora",
  "look": "l1-86MFOaIJU",
  "cssVars": {
    "theme": { "radius": "11px", "menu-backdrop-blur": "36px", "duration": "160", "scale-active": "0.94" },
    "light": { "background": "...", "card": "rgba(...)", "primary": "..." },
    "dark":  { "background": "...", "card": "rgba(...)", "primary": "..." }
  },
  "lucent": {
    "version": 1,
    "seed": { "hue": 250, "saturation": 0.78, "baseTone": "tinted", "density": "default" },
    "material": {
      "surfaceStyle": "glass",
      "liquidVariant": "regular",
      "blurPx": 36,
      "saturate": 1.6,
      "tintDensity": "balanced",
      "specularRim": true,
      "rimOpacity": 1,
      "nestedPolicy": "auto-downgrade"
    },
    "effects": {
      "motionPreset": "expressive",
      "spotlight": { "enabled": true, "intensity": 0.24, "radius": 220 },
      "borderBeam": { "enabled": true, "durationMs": 4600, "opacity": 0.88 },
      "aurora": { "enabled": true, "intensity": "balanced", "animated": true },
      "tactile": { "enabled": true, "ripple": true, "pressScale": 0.94 }
    }
  }
}
```

## MCP Server Configuration

Run locally with Node.js 20+ or Bun (zero npm install required):

```json
{
  "mcpServers": {
    "lucent-nsh": {
      "command": "node",
      "args": ["/path/to/lucent-nsh/mcp/server.mjs"]
    }
  }
}
```

Available MCP tools:
- `list_components` — Filter by category (`glass`, `effects`, `shell`, `recipes`, `interop`) or keyword.
- `get_component` — Full props, synced tokens, and copyable TSX for any component slug.
- `create_lucent_theme` — Generate a verified `LucentThemeFile` + `?look=l...` code + WCAG audit from any preset, look code, hue, blur, or effects configuration.
- `check_usage` — Audit TSX or `theme.json` for Liquid Glass, nested-blur, or NSH syntax pitfalls.
