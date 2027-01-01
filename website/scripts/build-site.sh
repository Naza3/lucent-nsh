#!/usr/bin/env sh
set -eu

# Build Lucent NSH documentation website (Astro + Tailwind 4 + Style Registry + llms.txt).
# Pass `--with-nsh` when `nsh` CLI + wasm32 toolchain are installed to also compile `apps/gallery`
# into `website/public/nsh-embed/` via `build-wasm.sh` before Astro bundles the static site.

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
WEBSITE_DIR="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
ROOT_DIR="$(CDPATH= cd -- "$WEBSITE_DIR/.." && pwd)"
OUT_DIR="${SITE_OUT_DIR:-$WEBSITE_DIR/dist}"

if [ "${1:-}" = "--with-nsh" ]; then
  if command -v nsh >/dev/null 2>&1; then
    echo "Building native NSH gallery WebAssembly embed into $WEBSITE_DIR/public/nsh-embed ..."
    bash "$SCRIPT_DIR/build-wasm.sh" "$WEBSITE_DIR/public/nsh-embed"
  else
    echo "Note: --with-nsh requested, but 'nsh' CLI is not installed on PATH; skipping WASM embed." >&2
  fi
fi

cd "$ROOT_DIR"
if command -v bun >/dev/null 2>&1; then
  bun scripts/generate-assets.ts
  cd "$WEBSITE_DIR"
  SITE_OUT_DIR="$OUT_DIR" bun --bun astro build
else
  node scripts/generate-assets.ts
  cd "$WEBSITE_DIR"
  SITE_OUT_DIR="$OUT_DIR" npx astro build
fi

echo "Lucent NSH site built -> $OUT_DIR"
