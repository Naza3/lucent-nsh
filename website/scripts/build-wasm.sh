#!/usr/bin/env bash
# Compiles apps/gallery (including EmbedStage for all 26 components, Hero, and Studio)
# into a real NSH WebAssembly bundle at website/public/nsh-embed/.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WEBSITE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_DIR="$(cd "$WEBSITE_DIR/.." && pwd)"
OUT_DIR="${1:-$WEBSITE_DIR/public/nsh-embed}"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

export PATH="$HOME/.local/bin:/opt/cargo/bin:$PATH"
export CC_wasm32_unknown_unknown="${CC_wasm32_unknown_unknown:-$(command -v clang)}"
export AR_wasm32_unknown_unknown="${AR_wasm32_unknown_unknown:-$(command -v llvm-ar)}"
if [ -z "${LIBCLANG_PATH:-}" ]; then
  for dir in /usr/lib/llvm-19/lib /usr/lib/llvm-18/lib /usr/lib/llvm-17/lib /usr/lib/x86_64-linux-gnu; do
    if [ -d "$dir" ] && ls "$dir"/libclang*.so* >/dev/null 2>&1; then
      export LIBCLANG_PATH="$dir"
      break
    fi
  done
fi
export CARGO_PROFILE_WEB_LTO="${CARGO_PROFILE_WEB_LTO:-thin}"
export CARGO_PROFILE_WEB_CODEGEN_UNITS="${CARGO_PROFILE_WEB_CODEGEN_UNITS:-16}"

echo "› Building real NSH WebAssembly bundle from apps/gallery/App.tsx"
echo "  nsh: $(nsh --version)"
(
  cd "$REPO_DIR/apps/gallery"
  nsh package --target web App.tsx -o "$TMP_DIR/web"
)

PKG_DIR="$(find "$TMP_DIR/web" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
if [ -z "$PKG_DIR" ]; then
  PKG_DIR="$TMP_DIR/web"
fi

# Static hosts (GitHub Pages / Cloudflare Pages) compress on the fly; drop duplicate .br/.gz files.
find "$PKG_DIR" \( -name '*.br' -o -name '*.gz' \) -delete

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"
cp -R "$PKG_DIR"/. "$OUT_DIR"/

# Patch index.html for seamless full-bleed iframe embedding (hide splash status bar, lock full height).
if [ -f "$OUT_DIR/index.html" ]; then
  node -e '
    const fs = require("node:fs");
    const p = process.argv[1];
    let html = fs.readFileSync(p, "utf8");
    const style = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%238b7cf6%22/%3E%3C/svg%3E"><style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent!important}#status{display:none!important}</style>`;
    if (!html.includes("#status{display:none")) {
      html = html.replace("</head>", style + "</head>");
    }
    fs.writeFileSync(p, html);
  ' "$OUT_DIR/index.html"
fi

NSH_VER="$(nsh --version | tr -d '\n')"
cat > "$OUT_DIR/manifest.json" <<EOF
{
  "engine": "nsh-wasm",
  "nshVersion": "$NSH_VER",
  "builtAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF

echo "✓ Built real NSH WASM bundle into $OUT_DIR"
ls -lh "$OUT_DIR"
