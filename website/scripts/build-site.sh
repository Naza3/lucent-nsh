#!/usr/bin/env sh
set -eu

# Build Lucent NSH documentation website (Astro + Tailwind 4 + Style Registry + llms.txt).
# Pass `--with-nsh` when `nsh` CLI is installed to also compile `apps/gallery` as a live Web WASM embed.

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
WEBSITE_DIR="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
ROOT_DIR="$(CDPATH= cd -- "$WEBSITE_DIR/.." && pwd)"
OUT_DIR="${SITE_OUT_DIR:-$WEBSITE_DIR/dist}"

cd "$ROOT_DIR"
bun scripts/generate-assets.ts

cd "$WEBSITE_DIR"
SITE_OUT_DIR="$OUT_DIR" bun --bun astro build

if [ "${1:-}" = "--with-nsh" ]; then
  if command -v nsh >/dev/null 2>&1; then
    echo "Building native NSH gallery Web embed into $OUT_DIR/embed/gallery ..."
    mkdir -p "$OUT_DIR/embed/gallery"
    (cd "$ROOT_DIR" && nsh package apps/gallery --target web --out "$OUT_DIR/embed/gallery")
  else
    echo "Note: --with-nsh requested, but 'nsh' CLI is not installed on PATH; skipping WASM embed." >&2
  fi
fi

echo "Lucent NSH site built -> $OUT_DIR"
