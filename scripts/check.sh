#!/usr/bin/env bash
# Single entry point used by developers and CI. Requires Node >= 22.12 and Python >= 3.10.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"

echo "== ui: test + build (also syncs the bundle into python/ and node/)"
(cd "$root/ui" && npm ci && npm test && npm run build)

echo "== python: tests (incl. golden conformance)"
(cd "$root/python" && python3 -m venv .venv && .venv/bin/pip -q install -e ".[dev]" && .venv/bin/pytest -q)

echo "== node: build + tests (incl. golden conformance) + packed-package smoke test"
(cd "$root/node" && npm ci && npm run build && npm test && npm run smoke)

echo "== web: the detector copy used by the playground is in sync with node/"
node "$root/scripts/sync-model.mjs" --check

echo "== web: lint + build"
(cd "$root/web" && npm ci && npm run lint && DATABASE_URL= npm run build)

echo "OK"
