#!/usr/bin/env bash
# Checks gotham-night after an edit: type-check, plugin validation, and a build of the
# backdrop scene (size and data: URLs). Run from anywhere; exits non-zero on failure.
set -u

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
HOOKS="$ROOT/hooks"
fail=0

echo "== type-check"
if (cd "$ROOT" && npx -y -p typescript tsc --noEmit -p tsconfig.json); then
  echo "ok"
else
  echo "FAIL: type errors above"; fail=1
fi

echo "== validate"
# Prefer the desktop app's own engine: an older claude on PATH may not know every component.
APP_CLAUDE="$(ls -dt "$HOME/Library/Application Support/Claude/claude-code"/*/*/claude.app/Contents/MacOS/claude 2>/dev/null | head -1)"
CLAUDE="${APP_CLAUDE:-$(command -v claude)}"
if [ -z "$CLAUDE" ]; then
  echo "skipped: no claude binary found"
elif "$CLAUDE" plugin validate "$ROOT" 2>&1 | tail -3 | tee /dev/stderr | grep -q "Validation passed"; then
  echo "ok"
else
  echo "FAIL: validation"; fail=1
fi

echo "== scene"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cp "$HOOKS"/*.ts "$HOOKS"/*.js "$TMP"/
sed 's/^const SCENE/export const SCENE/' "$HOOKS/register.tsx" > "$TMP/register.tsx"
cat > "$TMP/probe.mjs" <<'EOF'
const { pathToFileURL } = await import('node:url')
const { SCENE } = await import(pathToFileURL(process.argv[2]).href)
const size = SCENE.length
const dataUrl = SCENE.includes('data:')
const image = /<image\b/.test(SCENE)
console.log(`${size} chars (limit 131072), data: URL ${dataUrl}, <image> ${image}`)
process.exit(size >= 131072 || dataUrl || image ? 1 : 0)
EOF
if command -v bun >/dev/null; then RUN=(bun); else RUN=(npx -y tsx); fi
if "${RUN[@]}" "$TMP/probe.mjs" "$TMP/register.tsx"; then
  echo "ok"
else
  echo "FAIL: scene too large, has a data: URL or an <image>, or failed to build"; fail=1
fi

exit $fail
