# Draft: first public post (NOT published — needs the founder's approval)

Use only after: a domain exists, the waitlist works in production, and the packages can really be installed (today they cannot). Read each community's self-promotion rules first. Nothing here refers to any client or employer.

## Short version (forums / social)
**Veneer: OpenAPI in, installable web app out (pre-release, looking for testers)**

I'm building Veneer: it reads your OpenAPI document and serves list / create / edit / delete screens, with login and PWA support, next to your FastAPI or Express backend. One line to mount it, no frontend project.

What works today (tested in a browser against a small demo API): list with search, sorting and server-side pagination and search (when your API declares them), one level of nested resources, forms generated from your schemas, bearer-token login or a hand-off to your own sign-in page (tested with a plain redirect, not a real identity provider), optional hiding of create/edit/delete (screens only, not authorization), an X-Veneer-Action header on every call, installable shell. Python (FastAPI) is the most tested path; a Node adapter passes its tests but has less mileage.

What it does not do yet: nesting deeper than one level, file uploads, custom screens, OAuth flows. It is an alpha on PyPI and npm (veneerkit), MIT licensed from 0.1.0a2 / 0.1.0-alpha.2 on (0.1.0a1 shipped under a proprietary evaluation licence).

I'd like to talk to 10 people who have a backend and no frontend capacity: how do you handle screens today? 15-minute calls, no pitch. Reply here or join the waitlist: <link, after the domain exists>

## Longer version (blog / Show-style post) outline
1. The problem: an API exists, someone needs screens.
2. The four ways to solve it, with sources (reuse the guide at /guides/ui-from-openapi).
3. How the OpenAPI → screens mapping works (the four rules from the guide).
4. What I learned building it: FastAPI emits OpenAPI 3.1 (`anyOf` with `null`), keeping Python and Node in sync with golden files, testing the packed package in a clean project.
5. Limits, honestly. 6. Ask: testers and interviews.

## Claims to keep honest
No "production ready", no benchmarks, no customer numbers, no price until it exists. Say "pre-release".
