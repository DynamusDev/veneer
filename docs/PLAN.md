# Veneer: validation plan and MVP scope (draft)

Budget: 8 h/week. Closed source until 2026-12-04, MIT since (decision: open-source it; see docs/PUBLISHING.md). Audience: devs and tech companies without frontend capacity.

## Hypothesis
A package installed in a FastAPI repo reads its OpenAPI contract and serves an installable PWA (CRUD screens, auth, theme). No frontend work needed.

## Validation (weeks 1-4, ~32 h, no payment code)
- W1: landing page (single HTML, dark green, inline SVG) + waitlist form. Copy: "Your backend already has a contract. Get the app."
- W2: 10 people (devs in Python communities, small tech teams) to talk to; interview script below.
- W3-4: run interviews, record answers, decide go / pivot / stop.
- Go signal: at least 3 of 10 say they would pay or give a real project to try it, and 30+ waitlist signups from non-friends.

## Interview script (15 min)
1. Last time you needed a UI for a backend: what did you do, how long did it take?
2. What did you use (Retool, Appsmith, hand-written React, nothing)? What annoyed you?
3. Who needed that UI (you, ops, customers)?
4. Show landing: what would stop you from using it?
5. What would you pay, and who signs off?

## MVP scope (only after Go)
- Python + FastAPI only. Input: openapi.json. Output: PWA (manifest, service worker, offline shell).
- Screens: list, detail, create/edit forms from schemas; bearer-token auth.
- One-command install, tests, docs. Verified in a clean project, not only in this repo.
- Out: Node adapter, payments, AI support (later stages).

## Open items (cannot verify yet)
- Competitor pricing figures come from third-party blogs; confirm on official pages.
- Name availability: `veneer` on npm/PyPI, domain, trademark not checked.
