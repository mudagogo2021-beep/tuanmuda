#!/usr/bin/env bash
# Build the static Tuan Muda Globe edition. No API keys are read or written.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

export GEV_BASE="${GEV_BASE:-/tuanmuda/globe/}"
export GEV_STATIC_WEB="${GEV_STATIC_WEB:-1}"

HOLD=""
if [ -d public/events/bhote-koshi-2026 ]; then
  HOLD="$(mktemp -d)"
  mv public/events/bhote-koshi-2026 "$HOLD/bhote-koshi-2026"
  trap 'if [ -n "$HOLD" ] && [ -d "$HOLD/bhote-koshi-2026" ]; then mkdir -p public/events; mv "$HOLD/bhote-koshi-2026" public/events/bhote-koshi-2026; fi' EXIT
fi

rm -rf dist
npx vite build

OUT="${ROOT}/muda-edition/web-output"
rm -rf "$OUT"
cp -a dist "$OUT"

# vite-plugin-cesium may emit files under dist/<base>/cesium. The site is
# already served from that base, so move them to $OUT/cesium.
if [ -d "$OUT/tuanmuda/globe/cesium" ]; then
  rm -rf "$OUT/cesium"
  mv "$OUT/tuanmuda/globe/cesium" "$OUT/cesium"
  rmdir "$OUT/tuanmuda/globe" 2>/dev/null || true
  rmdir "$OUT/tuanmuda" 2>/dev/null || true
fi

# License and attribution travel with the published files (MIT requirement).
cp -a LICENSE "$OUT/LICENSE.txt"
cp -a DATA_SOURCES.md THIRD_PARTY_NOTICES.md "$OUT/"
cp -a muda-edition/ATTRIBUTION.md muda-edition/README.md muda-edition/PATCHES.md "$OUT/"

# Belt and braces: never ship the two NC datasets even if a path leaked through.
rm -rf "$OUT/events/bhote-koshi-2026" \
       "$OUT/assets/"*telegeography* \
       "$OUT/assets/"*bhote-koshi* 2>/dev/null || true

# Confirm no obvious baked secrets in the output.
if grep -R -l -E 'CESIUM_ION_TOKEN=ey|GOOGLE_MAPS_API_KEY=AIza|sk-[A-Za-z0-9]{20,}|OPENAI_API_KEY=' "$OUT" 2>/dev/null; then
  echo "Refusing to ship output that looks like it contains a secret" >&2
  exit 1
fi

echo "Static edition written to $OUT (base $GEV_BASE)"
du -sh "$OUT"
