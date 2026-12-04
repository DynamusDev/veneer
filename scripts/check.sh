#!/usr/bin/env bash
# Single entry point used by developers and CI. Requires Node >= 22.12 and Python >= 3.10.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"

echo "== ui: test + build"
(cd "$root/ui" && npm ci && npm test && npm run build)

echo "== python: tests"
(cd "$root/python" && python3 -m venv .venv && .venv/bin/pip -q install -e ".[dev]" && .venv/bin/pytest -q)

echo "== web: lint + build"
(cd "$root/web" && npm ci && npm run lint && DATABASE_URL= npm run build)

echo "OK"
