import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { COMPONENT_CATALOG } from "../scripts/catalog.ts";
import { COMPONENT_DRAWINGS } from "../website/src/lib/component-drawings.ts";

describe("Catalog, Component Wall & Real NSH WASM Embed 1:1 Parity", () => {
  test("every catalog component points to a real sourceFile, has a bespoke drawing, and has a real NSH WASM EmbedStage route", () => {
    const embedSrc = readFileSync("apps/gallery/EmbedStage.tsx", "utf8");
    const tsx = new Bun.Transpiler({ loader: "tsx" });

    expect(COMPONENT_CATALOG.length).toBeGreaterThanOrEqual(26);

    const seen = new Set<string>();
    for (const entry of COMPONENT_CATALOG) {
      expect(seen.has(entry.slug)).toBe(false);
      seen.add(entry.slug);

      // 1. Source file exists in packages/
      expect(existsSync(entry.sourceFile)).toBe(true);

      // 2. Bespoke 1:1 drawing exists in website component wall
      expect(typeof COMPONENT_DRAWINGS[entry.slug]).toBe("string");
      expect(COMPONENT_DRAWINGS[entry.slug].trim().length).toBeGreaterThan(40);

      // 3. Dedicated real NSH WASM route exists in apps/gallery/EmbedStage.tsx
      expect(embedSrc.includes(`case "${entry.slug}":`)).toBe(true);

      // 4. Copyable TSX snippet parses cleanly
      expect(() => tsx.transformSync(entry.code)).not.toThrow();
    }
  });
});
