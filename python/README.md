# veneer (Python adapter) — v0.0.1, pre-release

```python
from veneer.fastapi import mount
mount(app)          # UI at /app, model at /app/_veneer.json
```

## CLI (any backend, preview/dev server)
```bash
veneer serve http://127.0.0.1:8911/openapi.json --port 8912   # backend derived from the spec URL
veneer serve ./openapi.json --api-url http://127.0.0.1:8911    # local file needs --api-url
```
Serves the UI at `/app/` and proxies every other path to the backend (forwards `Authorization`, `Content-Type`, `Accept`). Standard library only; not meant for production. Check that the port you pick is free: it will happily proxy to whatever answers there.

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
- PWA install prompt not tested in a browser; PNG 192/512 icons added (rasterised from the SVG with macOS Quick Look).
- Search, sort and pagination are client-side only (the whole list is fetched; server-side pagination is not used). Verified in a browser with 45 rows.
- Nested resources: one level only (`/parents/{id}/children[/{cid}]`), and only when the parent has a collection and an item route; deeper levels and orphans are listed as unsupported. Verified in a browser against the demo API (create / edit / delete / parent isolation).
- No offline data, JSON specs only, local `$ref` only.
- CLI tested only against the demo backend and with unit tests (proxy headers, 502, path traversal).
- Only one demo backend tested; auth is bearer-token only.
