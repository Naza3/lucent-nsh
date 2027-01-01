#!/usr/bin/env bun
/**
 * Single-source asset generator for Lucent NSH (works on both Bun and Node 24+):
 *   1. Generates `registry/registry.json`, `registry/schema.json`, and `registry/<preset>.json`
 *   2. Syncs `website/public/r/*` for live Style Registry HTTP serving
 *   3. Syncs `packages/theme/theme.json` and `examples/minimal/theme.json`
 *   4. Generates `website/public/llms.txt` and `website/public/llms-full.txt`
 *   5. Bundles `mcp/lib/bundle.mjs` so `mcp/server.mjs` runs in plain Node 20+ or Bun with zero deps
 */

import { mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  buildNshThemeJson,
  composeLucentTheme,
  encodeLucentLook,
  evaluateThemeContrast,
  LUCENT_PRESETS,
  LUCENT_THEME_SCHEMA_URL,
} from "../packages/theme/index.ts";
import { CATEGORY_META, COMPONENT_CATALOG } from "./catalog.ts";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SCRIPT_DIR, "..");
const REGISTRY_DIR = join(ROOT, "registry");
const WEBSITE_PUBLIC_DIR = join(ROOT, "website", "public");
const WEBSITE_R_DIR = join(WEBSITE_PUBLIC_DIR, "r");
const MCP_LIB_DIR = join(ROOT, "mcp", "lib");

mkdirSync(REGISTRY_DIR, { recursive: true });
mkdirSync(WEBSITE_R_DIR, { recursive: true });
mkdirSync(MCP_LIB_DIR, { recursive: true });

const SITE_ORIGIN = "https://naza3.github.io/lucent-nsh";

function writeJsonBoth(filename: string, data: unknown) {
  const text = `${JSON.stringify(data, null, 2)}\n`;
  writeFileSync(join(REGISTRY_DIR, filename), text, "utf8");
  writeFileSync(join(WEBSITE_R_DIR, filename), text, "utf8");
}

// 1. Schema for unified LucentThemeFile
const themeSchema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: LUCENT_THEME_SCHEMA_URL,
  title: "Lucent NSH Unified Theme File",
  description:
    "Unified theme.json compatible with native-shell/nsh-ui cssVars plus Lucent frosted-glass material and visual-effects extension.",
  type: "object",
  required: ["name", "cssVars"],
  properties: {
    $schema: { type: "string" },
    name: { type: "string" },
    look: {
      type: "string",
      pattern: "^l(?:[1-9]\\d*-)?[0-9A-Za-z]{1,14}$",
      description: "Compact versioned BigInt Base62 Theme Studio short code (e.g. l1-86MFOaIJU).",
    },
    cssVars: {
      type: "object",
      required: ["theme", "light", "dark"],
      properties: {
        theme: { type: "object", additionalProperties: { type: "string" } },
        light: { type: "object", additionalProperties: { type: "string" } },
        dark: { type: "object", additionalProperties: { type: "string" } },
      },
    },
    lucent: {
      type: "object",
      properties: {
        version: { const: 1 },
        seed: {
          type: "object",
          properties: {
            hue: { type: "number", minimum: 0, maximum: 359 },
            saturation: { type: "number", minimum: 0.25, maximum: 0.95 },
            baseTone: { enum: ["tinted", "neutral", "slate", "zinc", "stone", "silver"] },
            density: { enum: ["default", "compact"] },
          },
        },
        material: {
          type: "object",
          properties: {
            surfaceStyle: { enum: ["glass", "solid", "contrast"] },
            liquidVariant: { enum: ["regular", "clear"] },
            blurPx: { type: "number", minimum: 0, maximum: 64 },
            saturate: { type: "number", minimum: 1, maximum: 2.2 },
            tintDensity: { enum: ["airy", "balanced", "frosted", "dense"] },
            specularRim: { type: "boolean" },
            rimOpacity: { type: "number", minimum: 0, maximum: 1.5 },
            nestedPolicy: { enum: ["auto-downgrade", "allow"] },
          },
        },
        effects: {
          type: "object",
          properties: {
            motionPreset: { enum: ["expressive", "snappy", "calm"] },
            spotlight: { type: "object" },
            borderBeam: { type: "object" },
            aurora: { type: "object" },
            tactile: { type: "object" },
          },
        },
      },
    },
  },
};

writeJsonBoth("schema.json", themeSchema);

// 2. Style Registry items (1 per curated preset)
const registryItems = LUCENT_PRESETS.map((preset) => {
  const composed = composeLucentTheme(preset.choices, { name: preset.label });
  const audit = evaluateThemeContrast(composed);
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: preset.id,
    type: "registry:style",
    title: preset.label,
    description: preset.tagline,
    look: composed.look,
    wcagAA: audit.passesAA,
    cssVars: composed.cssVars,
    lucent: composed.lucent,
  };
  writeJsonBoth(`${preset.id}.json`, item);
  return {
    name: preset.id,
    type: "registry:style",
    title: preset.label,
    description: preset.tagline,
    look: composed.look,
    url: `${SITE_ORIGIN}/r/${preset.id}.json`,
  };
});

writeJsonBoth("registry.json", {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "lucent-nsh",
  homepage: `${SITE_ORIGIN}/`,
  description:
    "Frosted-glass material presets, 360° dynamic WCAG themes, and visual-effect profiles for Native Shell (NSH) & nsh-ui.",
  items: registryItems,
});

// 3. Keep packages/theme/theme.json and examples/minimal/theme.json synchronized with zero drift
const baseThemeJson = buildNshThemeJson(250, "Lucent");
writeFileSync(
  join(ROOT, "packages", "theme", "theme.json"),
  `${JSON.stringify(baseThemeJson, null, 2)}\n`,
  "utf8",
);
const auroraTheme = composeLucentTheme(LUCENT_PRESETS[0].choices, { name: LUCENT_PRESETS[0].label });
writeFileSync(
  join(ROOT, "examples", "minimal", "theme.json"),
  `${JSON.stringify(auroraTheme, null, 2)}\n`,
  "utf8",
);

// 4. Generate `/llms.txt` and `/llms-full.txt`
const llmsTxt = `# Lucent NSH

> Frosted-glass material engine, 360° dynamic WCAG wallpaper-tint themes, visual effects, and desktop shell companion for \`native-shell/nsh-ui\`.

- Website & Theme Studio: ${SITE_ORIGIN}/
- Customize Frosted-Glass Themes: ${SITE_ORIGIN}/customize
- Component Explorer: ${SITE_ORIGIN}/components
- 360° WCAG Color Lab: ${SITE_ORIGIN}/colors
- Agent Skill & MCP Setup: ${SITE_ORIGIN}/skill
- Style Registry Index: ${SITE_ORIGIN}/r/registry.json
- Unified Theme Schema: ${SITE_ORIGIN}/r/schema.json
- Full Documentation (single file): ${SITE_ORIGIN}/llms-full.txt

## Install Agent Skill

\`\`\`bash
npx skills add Naza3/lucent-nsh
\`\`\`

## Quick Start (Unified Theme + Frosted Glass + nsh-ui)

\`\`\`tsx
import { LucentProvider, GlassSurface, AuroraBackdrop } from "lucent-nsh";
import { Button } from "nsh-ui";

// Pass either a full exported theme.json (\`theme={myTheme}\`) or a Studio Base62 look code (\`look="l1-..."\`)
<LucentProvider look="${encodeLucentLook(LUCENT_PRESETS[0].choices)}" mode="system">
  <AuroraBackdrop>
    <GlassSurface radius="panel" padding={24}>
      <Button>Synced with nsh-ui</Button>
    </GlassSurface>
  </AuroraBackdrop>
</LucentProvider>
\`\`\`

## Curated Glass Presets (\`/r/<id>.json\`)

${LUCENT_PRESETS.map((p) => `- **${p.label}** (\`${p.id}\`, look \`${encodeLucentLook(p.choices)}\`): ${p.tagline} — ${SITE_ORIGIN}/r/${p.id}.json`).join("\n")}

## Component Catalog (${COMPONENT_CATALOG.length} entries)

${COMPONENT_CATALOG.map((c) => `- **${c.name}** (\`${c.category}\`, \`${c.sourceFile}\`): ${c.summary} — ${SITE_ORIGIN}/components/${c.slug}`).join("\n")}
`;

const llmsFullTxt = `${llmsTxt}

---

# Full Component API & Usage Reference

${COMPONENT_CATALOG.map((c) => {
  const propsTable = c.props
    .map(
      (p) =>
        `| \`${p.name}\` | \`${p.type.replace(/\|/g, "\\|")}\` | ${p.defaultValue ? `\`${p.defaultValue}\`` : "—"} | ${p.description} |`,
    )
    .join("\n");
  return `## ${c.name} (\`${c.slug}\`)

- Category: ${CATEGORY_META[c.category].label}
- Source: \`${c.sourceFile}\`
- Tokens: ${c.tokens.map((t) => `\`${t}\``).join(", ")}

${c.description}

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
${propsTable}

\`\`\`tsx
${c.code}
\`\`\`
`;
}).join("\n---\n\n")}
`;

writeFileSync(join(WEBSITE_PUBLIC_DIR, "llms.txt"), llmsTxt, "utf8");
writeFileSync(join(WEBSITE_PUBLIC_DIR, "llms-full.txt"), llmsFullTxt, "utf8");

// 5. Bundle zero-dependency ESM helper for `mcp/server.mjs` (runs on plain Node 20+ or Bun)
const mcpEntrySource = `export * from "../../packages/theme/index.ts";
export { buildGlassSurfaceSpecPure, resolveMaterialTier } from "../../packages/glass/material-resolver.ts";
export { CATEGORY_META, COMPONENT_CATALOG, findComponent } from "../../scripts/catalog.ts";
`;
const tmpEntryPath = join(MCP_LIB_DIR, "_entry.ts");
writeFileSync(tmpEntryPath, mcpEntrySource, "utf8");

try {
  const bunRuntime = (globalThis as unknown as {
    Bun?: {
      build: (opts: Record<string, unknown>) => Promise<{ success: boolean; logs: unknown[] }>;
    };
  }).Bun;

  if (bunRuntime) {
    const buildRes = await bunRuntime.build({
      entrypoints: [tmpEntryPath],
      outdir: MCP_LIB_DIR,
      naming: "bundle.mjs",
      target: "node",
      format: "esm",
      minify: false,
    });
    if (!buildRes.success) {
      console.error("Failed to build mcp/lib/bundle.mjs:", buildRes.logs);
      process.exit(1);
    }
  } else {
    const esbuildPath = join(ROOT, "website", "node_modules", "esbuild", "lib", "main.js");
    const esbuild = await import(pathToFileURL(esbuildPath).href);
    await esbuild.build({
      entryPoints: [tmpEntryPath],
      outfile: join(MCP_LIB_DIR, "bundle.mjs"),
      bundle: true,
      platform: "node",
      format: "esm",
      minify: false,
    });
  }
} finally {
  try {
    unlinkSync(tmpEntryPath);
  } catch {
    // ignore
  }
}

console.log(
  `Generated ${registryItems.length} style registry files, theme.json files, llms.txt, llms-full.txt, and mcp/lib/bundle.mjs`,
);
