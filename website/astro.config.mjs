import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

const configured = process.env.PUBLIC_SITE_BASE || "/";
const BASE = configured === "/" ? "/" : `/${configured.replace(/^\/+|\/+$/g, "")}/`;

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || "https://naza3.github.io",
  base: BASE,
  outDir: process.env.SITE_OUT_DIR || "./dist",
  output: "static",
  trailingSlash: "ignore",
  build: {
    assets: "assets",
    inlineStylesheets: "auto",
  },
  vite: {
    plugins: [tailwindcss()],
    server: {
      fs: {
        allow: [".."],
      },
    },
  },
});
