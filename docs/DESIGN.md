# Veneer: product design (draft v0)

## Principle
One source of truth: the OpenAPI document. Everything else is derived.

## Pipeline
1. **Loader**: fetch/read `openapi.json` (3.0 and 3.1), resolve `$ref`.
2. **Resource model (IR)**: detect resources from paths (`/items`, `/items/{id}`) and map operations to list / detail / create / update / delete. Fields, types, enums, required flags come from schemas. Anything not detected is listed as "unsupported" in the output, never silently dropped.
3. **Renderer**: static prebuilt frontend (one shared bundle) that consumes the IR as JSON at runtime. The bundle is shared by the Python and Node adapters, so adapters stay thin.
4. **PWA layer**: web manifest, service worker (cached app shell, offline fallback page). Data is not cached offline in v0.
5. **Auth**: bearer token entered on a login screen, stored in memory/sessionStorage, sent to the API. No custom user store.
6. **Adapters**: Python (FastAPI first) mounts the bundle at `/app` and serves the IR at `/app/_veneer.json`. Node adapter comes after validation.

## Repo layout (planned)
- `ui/` shared frontend bundle (TypeScript, small, no heavy framework decisions yet)
- `python/veneer/` adapter + CLI (`veneer serve`)
- `fixtures/` sample OpenAPI documents, including messy ones
- `web/` marketing site (Next.js, Tailwind, shadcn/ui)
- `docs/`

## Decisions open
- UI framework for `ui/` (Preact vs Lit vs plain TS). Choose by bundle size and licence check.
- Pricing model: closed source, so licence keys. Candidate sellers: Polar, Lemon Squeezy, Stripe. Not before someone asks to pay.
- Customisation: theme tokens + per-resource overrides in a `veneer.toml`.

## First test (before any feature)
Take a stock FastAPI app in a clean venv, `pip install` the built wheel, run `veneer serve`, install the PWA in a browser. If this fails, nothing else matters.

## Status
Working end to end for FastAPI: `python/` (loader, resource detection, `mount()`), `ui/` (Preact + Vite, login/list/form/PWA shell), tested against a real FastAPI app in a real browser. Details and known issues: `python/README.md`.
Decisions taken: Preact + Vite (hand-written service worker instead of vite-plugin-pwa to keep dependencies minimal), hash routing so no server fallback is needed, relative asset base so it works under any mount path.
