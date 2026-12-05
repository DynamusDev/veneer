# Veneer

Reads your OpenAPI contract and serves an installable web app (PWA) with lists, forms and login, next to your Python or Node backend. Open source (MIT), pre-release.

| Path | What |
|---|---|
| `python/` | Python adapter: loader, resource detection, FastAPI `mount()`, `veneer serve` CLI |
| `node/` | Node adapter: Express-style middleware (port of the Python detector, checked against shared golden files) |
| `ui/` | Shared frontend bundle (Preact + Vite, hand-written service worker) |
| `web/` | Marketing site (Next.js, Tailwind, shadcn/ui, Prisma + Postgres waitlist) |
| `fixtures/` | OpenAPI samples and golden resource models |
| `docs/` | Plan, design, interview kit, deploy notes |

Run everything the way CI does: `./scripts/check.sh` (Node >= 22.12, Python >= 3.10).

Status and known issues: `python/README.md`, `node/README.md`. Nothing is published to npm/PyPI and no deploy exists yet.

## License

MIT, see `LICENSE`. This applies from 0.1.0a2 (PyPI) and 0.1.0-alpha.2 (npm). The first alpha, 0.1.0a1 / 0.1.0-alpha.1, was released under a proprietary evaluation license and stays under the terms it shipped with.
