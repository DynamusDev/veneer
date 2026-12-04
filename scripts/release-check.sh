#!/usr/bin/env bash
# Builds the release artifacts and checks THEM (not the source), the way a user will receive them.
# It does not publish and needs no credentials. Usage: PYTHON=python3.12 ./scripts/release-check.sh
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
py="${PYTHON:-python3}"

echo "== ui: build the bundle (copied into python/ and node/)"
(cd "$root/ui" && npm ci && npm run build)

echo "== python: build the wheel and inspect it"
[ -d "$root/.release-venv" ] || "$py" -m venv "$root/.release-venv"
"$root/.release-venv/bin/pip" -q install --upgrade build twine
(cd "$root/python" && rm -rf dist && "$root/.release-venv/bin/python" -m build --wheel -o dist)
whl="$(ls "$root"/python/dist/*.whl)"
contents="$("$root/.release-venv/bin/python" -m zipfile -l "$whl")"
for need in "veneer/static/index.html" "veneer/THIRD_PARTY_NOTICES.txt" "licenses/LICENSE"; do
  echo "$contents" | grep -q "$need" || { echo "wheel is missing $need" >&2; exit 1; }
done
if echo "$contents" | grep -E -q "\.env|fixtures/|tests/|\.map$"; then echo "wheel contains files that should not ship:" >&2; echo "$contents" | grep -E "\.env|fixtures/|tests/|\.map$" >&2; exit 1; fi
"$root/.release-venv/bin/twine" check "$whl"

echo "== python: install the wheel in a clean venv and use it"
tmp="$(mktemp -d)"; "$py" -m venv "$tmp/v"
"$tmp/v/bin/pip" -q install "$whl" fastapi
"$tmp/v/bin/python" -c "import veneer, pathlib; from veneer.fastapi import mount; assert (pathlib.Path(veneer.__file__).parent/'static'/'index.html').exists(); print('import + bundled UI ok')"
"$tmp/v/bin/veneer" --help >/dev/null && echo "CLI ok"
"$tmp/v/bin/pip" show veneerkit | grep -E "^(Name|Version|License)" || true
rm -rf "$tmp"

echo "== node: build, test, pack and look at the tarball"
(cd "$root/node" && npm ci && npm run build && npm test && npm run smoke)
(cd "$root/node" && npm pack --dry-run 2>&1 | grep -E "npm notice (name|version|filename|total files|package size|unpacked size)|LICENSE|THIRD_PARTY|static/index.html")

echo
echo "Artifacts are ready and checked. Publishing is yours to run: see docs/PUBLISHING.md"
