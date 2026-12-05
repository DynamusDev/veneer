# veneerkit (Python adapter) — v0.1.0a1, pre-release

Install: `pip install --pre veneerkit` (a plain `pip install veneerkit` also works while only pre-releases exist). The distribution is called `veneerkit` because `veneer` is taken on PyPI; you still `import veneer`, and the command is `veneer`. MIT licensed (see `LICENSE`); 0.1.0a1 shipped under a proprietary evaluation license, 0.1.0a2 and later are MIT. Third-party notices: `veneer/THIRD_PARTY_NOTICES.txt`.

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

## Build from source (this repo)
```bash
cd ui && nvm use && npm install && npm run build   # writes python/src/veneer/static
cd ../python && python -m build --wheel            # wheel includes static/ (hatch "artifacts")
pip install dist/veneerkit-0.1.0a1-py3-none-any.whl fastapi uvicorn
```
`mount()` raises `RuntimeError` if `static/index.html` is missing (e.g. installed from source without building the UI).

## Verified (2026-12-04)
- Wheel installed in a clean venv, demo FastAPI app (`examples/fastapi_demo`), real browser: login, list, create (with validation), edit, delete, 401 -> back to login, service worker registered and active at `/app/`, manifest served.
- Bundle: ~8.7 KB gzip JS.

## White-label theme

For agencies and teams that hand the screens to someone else. All keys are optional:

```python
mount(app, theme={"name": "Acme Orders", "accent": "#0ea5e9",
                  "logo": "/static/acme.svg", "icon": "https://cdn.example.com/acme-512.png"})
```
Node: `veneer({ spec, theme })`. CLI: `veneer serve openapi.json --api-url ... --name "Acme Orders" --accent "#0ea5e9" --logo ... --icon ...`.

- `name`: header, browser tab and installed-app name (default: the OpenAPI title). `logo`: shown in the header. `accent`: buttons, links, selection. `icon`: a 512x512 PNG for the installed app and the favicon. Without `icon` the installed app keeps the generic Veneer icon, so set it if the client must not see the name.
- Values are checked against a short allow-list (hex colour; `https://`, `/path`, `./path` or base64 image `data:` URIs; name up to 60 characters) and a bad value fails at mount time, because they end up in CSS and in an `<img>` on your users' page.
- A dark brand colour is lightened until it reaches 3:1 contrast on the dark page; text on buttons switches between near-black and white.
- Verified in a browser (demo app with a dark red accent, logo and name): the Veneer name is not in the page text or the tab title. Not verified: the installed-app icon and name on a real device, and a PNG `icon`. Internal storage keys still start with `veneer.` (not visible to users).
- Not supported yet: custom fonts, light theme, several themes per app.

## Product UI languages

English and Brazilian Portuguese, chosen from the saved choice (localStorage), then the browser language, then English; a button in the header switches. Names that come from your API (resources, fields, error messages from the backend) are shown as they are. Verified in a browser: auto-detection from a pt-BR browser, switching on the form screen (validation errors are retranslated), and persistence after reload. Not verified: right-to-left or other languages.

## Access: login hand-off, hidden operations, audit header
```python
mount(app, "/app",
      auth={"login_url": "/auth/login"},                       # path or https:// URL
      allow={"*": ["list", "detail"], "items": ["list", "detail", "update"]})
```
CLI: `veneer serve openapi.json --api-url ... --login-url /auth/login --read-only`.

- **Login hand-off.** The sign-in screen becomes "Continue to sign in". The browser goes to `<login_url>?return=<app url>&state=<random>`; your login redirects back to `<return>#access_token=<token>&state=<same state>`. The app keeps the token for the tab only, removes it from the address bar, and ignores a hand-off whose `state` does not match the one it created (so a crafted link cannot sign you in with someone else's token) or whose token has unexpected characters. Veneer does not implement OIDC itself: your login does that and returns a token your API accepts as a Bearer token.
- **`allow`** hides screens and buttons for operations that are not listed; an entry for a resource overrides `"*"`. Operations: `list`, `detail`, `create`, `update`, `delete`. **This is not authorization**: anyone can call your API without this UI, so your API must enforce permissions.
- **Audit header.** Every call from the UI carries `X-Veneer-Action: <resource>.<operation>` (for example `items.update`), percent-encoded, so your backend can tell UI edits apart in its audit log. The CLI proxy forwards it.
- Verified in a browser with the FastAPI adapter (wheel installed in a clean venv, a login route that simply redirects back): external sign-in, token removed from the URL, create/delete hidden, edit and nested read-only screens, the header seen by the backend, and a forged link with a wrong `state` rejected without storing a token. Unit-tested: validation and conformance with the Node implementation (shared cases in `fixtures/access/cases.json`), the CLI flags reaching the served model, and the header crossing the proxy. **Not verified:** a real identity provider, the Node adapter or the CLI flags against a live backend in a browser, and other `allow` setups than the one above.

## Known issues / not verified
- **FastAPI 0.165.1 + opentelemetry-api 1.46.0 return 500 on every request** (`TypeError: get_logger() takes 1 positional argument but 3 positional arguments...` inside `fastapi/telemetry`). Not caused by Veneer; pinning `opentelemetry-api<1.46` fixed it in the test venv (1.45.3). Not reported upstream yet.
- PWA install prompt not tested in a browser; PNG 192/512 icons added (rasterised from the SVG with macOS Quick Look).
- Pagination: detected from the list endpoint's query parameters (`limit` + `offset`/`skip`, or `page` + a size parameter) and requested one page at a time. The total comes from a `total`/`count` field in a wrapper object when present; otherwise "Next" stays enabled while a page is full. Search: if the list endpoint has a string query parameter named `q`, `search` or `query` (in that priority; `Optional[str]` counts), the search box is sent to the API (300 ms debounce, back to page 1) and works across pages; otherwise it filters the loaded page in the browser. Sorting always applies to the loaded page only. Without detected pagination parameters the whole list is fetched and paginated in the browser. Verified in a browser with 41 rows (found an item on page 3, empty result, clear). Verified in a browser against the demo API (46 rows: pages, last-page delete).
- Nested resources: one level only (`/parents/{id}/children[/{cid}]`), and only when the parent has a collection and an item route; deeper levels and orphans are listed as unsupported. Verified in a browser against the demo API (create / edit / delete / parent isolation).
- No offline data, JSON specs only, local `$ref` only.
- CLI tested only against the demo backend and with unit tests (proxy headers, 502, path traversal).
- Only one demo backend tested. Login is a bearer token or the hand-off below; there is no built-in SSO provider, per-user roles or audit log.
