#!/usr/bin/env node
/**
 * Lucent NSH Model Context Protocol (MCP) Server — zero external dependencies.
 * Works directly in Node.js 20+ and Bun over stdio JSON-RPC 2.0.
 *
 * Tools:
 *   - list_components: Browse Lucent glass, effects, shell, recipes, and nsh-ui interop entries
 *   - get_component:   Read props, tokens, source path, and copyable TSX usage for any component
 *   - create_lucent_theme: Compose a unified LucentThemeFile (nsh-ui cssVars + lucent glass/effects)
 *                          from a Studio `?look=l...` code, preset name, or custom glass/hue options
 *   - check_usage:     Static checker for Lucent + nsh-ui TSX & theme.json pitfalls
 */

import readline from "node:readline";
import {
  CATEGORY_META,
  COMPONENT_CATALOG,
  composeLucentTheme,
  decodeLucentLook,
  DEFAULT_STUDIO_CHOICES,
  encodeLucentLook,
  evaluateThemeContrast,
  findComponent,
  LUCENT_PRESETS,
  toPureNshUiTheme,
} from "./lib/bundle.mjs";

const SERVER_INFO = {
  name: "lucent-nsh",
  version: "0.0.1",
};

const TOOLS = [
  {
    name: "list_components",
    description:
      "List Lucent NSH frosted-glass primitives, visual effects, desktop shell widgets, recipes, and nsh-ui interop hooks.",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["glass", "effects", "shell", "recipes", "interop"],
          description: "Optional category filter.",
        },
        query: {
          type: "string",
          description: "Optional substring search across names and summaries.",
        },
      },
    },
  },
  {
    name: "get_component",
    description:
      "Get full props table, synced nsh-ui tokens, source file path, and copyable TSX example for a Lucent component slug.",
    inputSchema: {
      type: "object",
      required: ["slug"],
      properties: {
        slug: {
          type: "string",
          description: 'Component slug, e.g. "glass-surface", "use-glass-style", "spotlight-card", "border-beam".',
        },
      },
    },
  },
  {
    name: "create_lucent_theme",
    description:
      "Generate a unified Lucent + nsh-ui theme.json (including frosted-glass blurPx, saturate, liquidVariant, tintDensity, specularRim, and effects config) from a Theme Studio `?look=l...` code, a curated preset, or explicit parameters.",
    inputSchema: {
      type: "object",
      properties: {
        look: {
          type: "string",
          description: "Base62 look code (`l...`) or full Theme Studio URL (`...?look=l...`).",
        },
        preset: {
          type: "string",
          enum: LUCENT_PRESETS.map((p) => p.id),
          description: "Curated preset ID.",
        },
        name: { type: "string", description: "Custom theme display name." },
        hue: { type: "number", minimum: 0, maximum: 359, description: "360° wallpaper seed hue." },
        surface: { type: "string", enum: ["glass", "solid", "contrast"] },
        baseTone: { type: "string", enum: ["tinted", "neutral", "slate", "zinc", "stone", "silver"] },
        glassDensity: { type: "string", enum: ["airy", "balanced", "frosted", "dense"] },
        blurPx: { type: "number", minimum: 0, maximum: 64 },
        saturate: { type: "number", minimum: 1, maximum: 2.2 },
        liquidVariant: { type: "string", enum: ["regular", "clear"] },
        specularRim: { type: "boolean" },
        effectsPack: { type: "string", enum: ["full", "subtle", "spotlight", "calm", "none"] },
        density: { type: "string", enum: ["default", "compact"] },
        pureNshUi: {
          type: "boolean",
          description: "When true, strip Lucent metadata and output pure nsh-ui `{ name, cssVars }` only.",
        },
      },
    },
  },
  {
    name: "check_usage",
    description:
      "Inspect TSX code or a unified Lucent theme.json for common cross-platform frosted-glass and nsh-ui pitfalls (Apple Liquid Glass backgroundColor conflicts, deprecated packages/ui imports, nested double-blur risk, or invalid lucent fields).",
    inputSchema: {
      type: "object",
      required: ["code"],
      properties: {
        code: { type: "string", description: "TSX source or theme.json content to audit." },
        language: { type: "string", enum: ["tsx", "json"], default: "tsx" },
      },
    },
  },
];

function handleListComponents(args = {}) {
  const cat = args.category;
  const q = (args.query ?? "").trim().toLowerCase();
  const rows = COMPONENT_CATALOG.filter((item) => {
    if (cat && item.category !== cat) return false;
    if (!q) return true;
    return (
      item.slug.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q)
    );
  });

  const lines = rows.map(
    (c) => `- **${c.name}** (\`${c.slug}\` · ${CATEGORY_META[c.category].label}) — ${c.summary} [\`${c.sourceFile}\`]`,
  );
  return {
    content: [
      {
        type: "text",
        text: lines.length
          ? `Found ${rows.length} Lucent NSH components:\n\n${lines.join("\n")}`
          : "No matching Lucent NSH components found.",
      },
    ],
  };
}

function handleGetComponent(args = {}) {
  const slug = String(args.slug ?? "").trim().toLowerCase();
  const entry =
    findComponent(slug) ??
    COMPONENT_CATALOG.find((c) => c.name.toLowerCase() === slug);
  if (!entry) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Unknown component "${slug}". Available slugs: ${COMPONENT_CATALOG.map((c) => c.slug).join(", ")}`,
        },
      ],
    };
  }

  const propsMd = entry.props
    .map(
      (p) =>
        `- \`${p.name}: ${p.type}\`${p.defaultValue ? ` (default: \`${p.defaultValue}\`)` : ""} — ${p.description}`,
    )
    .join("\n");

  const md = `# ${entry.name}

- **Slug**: \`${entry.slug}\`
- **Category**: ${CATEGORY_META[entry.category].label}
- **Source**: \`${entry.sourceFile}\`
- **Synced Tokens**: ${entry.tokens.map((t) => `\`${t}\``).join(", ")}

${entry.description}

## Props
${propsMd}

## Usage
\`\`\`tsx
${entry.code}
\`\`\``;

  return { content: [{ type: "text", text: md }] };
}

function handleCreateTheme(args = {}) {
  let choices = { ...DEFAULT_STUDIO_CHOICES };
  let presetName = undefined;

  if (args.look) {
    const decoded = decodeLucentLook(String(args.look));
    if (!decoded) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Invalid look code "${args.look}". Copy a valid \`l...\` code or URL from Lucent Theme Studio.`,
          },
        ],
      };
    }
    choices = decoded;
  } else if (args.preset) {
    const found = LUCENT_PRESETS.find((p) => p.id === args.preset);
    if (!found) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Unknown preset "${args.preset}". Available: ${LUCENT_PRESETS.map((p) => p.id).join(", ")}`,
          },
        ],
      };
    }
    choices = { ...found.choices };
    presetName = found.label;
  }

  if (typeof args.hue === "number") {
    choices.hue = Math.round(((args.hue % 360) + 360) % 360);
    choices.accentPreset = "hue";
  }
  if (args.surface) choices.surface = args.surface;
  if (args.baseTone) choices.baseTone = args.baseTone;
  if (args.glassDensity) choices.glassDensity = args.glassDensity;
  if (typeof args.blurPx === "number") choices.blurPx = Math.max(0, Math.min(64, Math.round(args.blurPx / 2) * 2));
  if (typeof args.saturate === "number") choices.saturate = +Math.max(1, Math.min(2.2, args.saturate)).toFixed(1);
  if (args.liquidVariant) choices.liquidVariant = args.liquidVariant;
  if (typeof args.specularRim === "boolean") choices.specularRim = args.specularRim;
  if (args.effectsPack) choices.effectsPack = args.effectsPack;
  if (args.density) choices.density = args.density;

  const theme = composeLucentTheme(choices, { name: args.name ?? presetName });
  const audit = evaluateThemeContrast(theme);
  const look = encodeLucentLook(choices);
  const output = args.pureNshUi ? toPureNshUiTheme(theme) : theme;

  const summary = [
    `Look code: \`${look}\``,
    `WCAG AA Audit: ${audit.passesAA ? "PASS" : "WARN"} (min ratio ${audit.minRatio}:1)`,
    `Usage in NSH: \`<LucentProvider look="${look}">\` or save JSON as \`theme.json\` in \`nsh.json\`.`,
    "",
    "```json",
    JSON.stringify(output, null, 2),
    "```",
  ].join("\n");

  return { content: [{ type: "text", text: summary }] };
}

function handleCheckUsage(args = {}) {
  const code = String(args.code ?? "");
  const lang = args.language ?? (code.trim().startsWith("{") ? "json" : "tsx");
  const issues = [];

  if (lang === "json") {
    try {
      const parsed = JSON.parse(code);
      if (!parsed.cssVars || typeof parsed.cssVars !== "object") {
        issues.push('Missing required "cssVars" object (`theme`, `light`, `dark`).');
      }
      if (parsed.look && !decodeLucentLook(parsed.look)) {
        issues.push(`Invalid "look" code "${parsed.look}".`);
      }
      if (parsed.lucent?.material) {
        const m = parsed.lucent.material;
        if (typeof m.blurPx === "number" && (m.blurPx < 0 || m.blurPx > 64)) {
          issues.push(`lucent.material.blurPx (${m.blurPx}) should be between 0 and 64.`);
        }
        if (m.liquidVariant && !["regular", "clear"].includes(m.liquidVariant)) {
          issues.push(`lucent.material.liquidVariant must be "regular" or "clear".`);
        }
      }
    } catch (err) {
      issues.push(`Invalid JSON: ${err.message}`);
    }
  } else {
    if (/(?:packages|lucent-nsh)\/ui\b/.test(code)) {
      issues.push('Deprecated import "packages/ui" / "lucent-nsh/ui": import base controls from "nsh-ui" and glass from "lucent-nsh/glass".');
    }
    if (/packages\/core\b/.test(code)) {
      issues.push('Renamed import "packages/core": use "lucent-nsh/glass" instead.');
    }
    if (/from\s+["']\.\/packages\//.test(code)) {
      issues.push('Use package exports ("lucent-nsh", "lucent-nsh/glass", "lucent-nsh/effects", "lucent-nsh/shell") instead of relative "./packages/..." paths.');
    }
    if (/glassEffect\s*:\s*["'](?:regular|clear)/.test(code) && /backgroundColor\s*:\s*["'](?!transparent)/.test(code)) {
      issues.push('Apple Liquid Glass conflict: never paint a non-transparent `backgroundColor` over `glassEffect`; use `glassTintColor` + `backgroundColor: "transparent"`.');
    }
    if (/allowNestedBlur/.test(code)) {
      issues.push("Note: `allowNestedBlur` disables nested double-blur protection; prefer default auto-downgrade or `<ContextTintCard>`.");
    }
    if (/className=/.test(code)) {
      issues.push('NSH JSX uses `class="..."`, not React `className="..."`.');
    }
    if (/onClick=/.test(code)) {
      issues.push("NSH interactive elements use `onPress={...}`, not web `onClick={...}`.");
    }
  }

  return {
    content: [
      {
        type: "text",
        text: issues.length
          ? `Found ${issues.length} issue(s):\n${issues.map((i) => `- ${i}`).join("\n")}`
          : "No Lucent / NSH usage issues found.",
      },
    ],
  };
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function dispatch(req) {
  const { id, method, params } = req;
  if (method === "notifications/initialized") return;

  if (method === "initialize") {
    send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    });
    return;
  }

  if (method === "tools/list") {
    send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    return;
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments ?? {};
    let result;
    if (name === "list_components") result = handleListComponents(args);
    else if (name === "get_component") result = handleGetComponent(args);
    else if (name === "create_lucent_theme") result = handleCreateTheme(args);
    else if (name === "check_usage") result = handleCheckUsage(args);
    else {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Unknown tool: ${name}` },
      });
      return;
    }
    send({ jsonrpc: "2.0", id, result });
    return;
  }

  if (id !== undefined) {
    send({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Unsupported method: ${method}` },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    dispatch(JSON.parse(trimmed));
  } catch (err) {
    send({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: `Parse error: ${err.message}` },
    });
  }
});
