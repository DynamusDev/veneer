# veneer (Python adapter) — v0.0.1, pre-release

```python
from veneer.fastapi import mount
mount(app)          # UI at /app, model at /app/_veneer.json
```

## Build and install (from this repo, not published anywhere)
```bash
cd ui && nvm use && npm install && npm run build   # writes python/src/veneer/static
cd ../python && python -m build --wheel            # wheel includes static/ (hatch "artifacts")
pip install dist/veneer-0.0.1-py3-none-any.whl fastapi uvicorn
```
`mount()` raises `RuntimeError` if `static/index.html` is missing (e.g. installed from source without building the UI).

## Verified (2026-12-04)
- Wheel installed in a clean venv, demo FastAPI app (`examples/fastapi_demo`), real browser: login, list, create (with validation), edit, delete, 401 -> back to login, service worker registered and active at `/app/`, manifest served.
- Bundle: ~8.7 KB gzip JS.

## Known issues / not verified
- **FastAPI 0.165.1 + opentelemetry-api 1.46.0 return 500 on every request** (`TypeError: get_logger() takes 1 positional argument but 3 positional arguments...` inside `fastapi/telemetry`). Not caused by Veneer; pinning `opentelemetry-api<1.46` fixed it in the test venv (1.45.3). Not reported upstream yet.
- PWA install prompt not tested in a browser; icon is SVG only (no 192/512 PNG).
- No offline data, no CLI, no Node adapter, JSON specs only, local `$ref` only.
- Only one demo backend tested; auth is bearer-token only.
