# Publishing veneerkit (PyPI + npm): the steps are yours

**Status (2026-12-04): published.** PyPI `0.1.0a1` and npm `0.1.0-alpha.1` were published by the owner; a clean install from each real registry was tested (import works, UI bundled, licence and notice inside), and the release is tagged `v0.1.0a1`. The npm publish printed "being processed", and for a few minutes the registry showed only a `0.0.0-stage` version; it later showed both versions. That `0.0.0-stage` version is still there (cause unknown; consider `npm deprecate veneerkit@0.0.0-stage "..."`).

**Status (2026-12-05): 0.1.0a2 / 0.1.0-alpha.2 are published, MIT licensed, and the GitHub repository is public.** Clean installs from both real registries were tested; the release is tagged `v0.1.0a2`. Right after publishing, `npm install veneerkit@alpha` failed with `ETARGET` for a few minutes (npm's own metadata cache; `--prefer-online` worked). Still open: the npm `latest` tag points to the old proprietary `0.1.0-alpha.1`; move it with `npm dist-tag add veneerkit@0.1.0-alpha.2 latest`.

The rest of this page is the checklist, kept for the next release. It is the checklist for the part that needs your accounts. Do the upload from your own terminal, **not** from the chat: tokens and one-time codes must never be typed into a chat or saved in the repository.

## What gets published
| | PyPI | npm |
|---|---|---|
| Name | `veneerkit` (import name stays `veneer`, command stays `veneer`) | `veneerkit` |
| Version | `0.1.0a2` (alpha; `0.1.0a1` is already out) | `0.1.0-alpha.2` with the default tag `alpha` (`0.1.0-alpha.1` is already out) |
| Install | `pip install --pre veneerkit` | `npm install veneerkit@alpha` |

`veneer` itself is taken on both registries by unrelated projects (checked 2026-12-04). `veneerkit` was free that day; names can be taken before you publish, so check again first (`pip index versions veneerkit`, `npm view veneerkit`: both should say not found).

Observed after publishing: because these are the only real versions, a plain `pip install veneerkit` and a plain `npm install veneerkit` both install the alpha (npm's `latest` and `alpha` tags both point to it).

## Before you publish: this is public and cannot be undone
- A published version number can never be reused or replaced. A mistake means a new version.
- The wheel and the tarball contain the Python and JavaScript source, and from 0.1.0a2 the MIT license lets anyone use, copy, modify and sell it. That cannot be undone for a version once it is published.
- The `LICENSE` is the standard MIT text with the holder written as `DynamusDev` (the GitHub name). Change it before publishing if you want a legal name. A closing paragraph says 0.1.0a1 stays under its old evaluation terms.
- No contact address is in the metadata on purpose (a personal e-mail would be public forever). Add one only if you choose to.
- There are no license keys and no payments: the project is MIT and free.
- The package pages show the READMEs, which list what is not verified. That is intended.

## 1. Accounts and two-factor (you, in a browser)
- pypi.org account with two-factor enabled; npmjs.com account with two-factor enabled (publishing asks for a one-time code).
- Use your personal accounts, not any work account.

## 2. Build and check the artifacts (I did this; repeat if you change anything)
```bash
PYTHON=python3.12 ./scripts/release-check.sh
```
It builds the UI, builds the wheel, checks that the bundled UI, the license and the third-party notice are inside, runs `twine check`, installs the wheel in a clean venv and imports it, runs the Node build, tests and the packed smoke test, and lists the npm tarball. It publishes nothing and needs no credentials.

## 3. Publish (your terminal)
**PyPI**
```bash
cd python
../.release-venv/bin/twine upload dist/veneerkit-0.1.0a2-py3-none-any.whl
```
Twine asks for credentials. Use an API token (user `__token__`) created at pypi.org; the first upload needs an account-wide token. After it succeeds, create a token scoped to the `veneerkit` project, use that from then on and delete the account-wide one.

**npm**
```bash
cd node
npm login          # once, with the one-time code
npm publish        # prepublishOnly rebuilds, tests and runs the packed smoke test first
```
`publishConfig` already sets the `alpha` tag and public access.

## 4. After publishing
1. Tag the release: `git tag v0.1.0a2 && git push origin v0.1.0a2`.
2. Test the real install path in an empty directory, with the registry and without being logged in (the briefing's rule: write down the exact errors a user would see):
   ```bash
   python3 -m venv t && t/bin/pip install --pre veneerkit fastapi && t/bin/python -c "from veneer.fastapi import mount"
   mkdir n && cd n && npm init -y && npm install veneerkit@alpha express
   ```
3. Tell me it is live. The landing page, the guide and the FAQ still say "not published"; I will change them to match what is true, and only then.

## Rolling back
You cannot replace a version. On PyPI you can yank a release (it stays downloadable by exact pin but is skipped by default); on npm `npm deprecate veneerkit@0.1.0-alpha.1 "reason"` is the safe option, because unpublishing is restricted once other packages could depend on it. Then publish `0.1.0a2` / `0.1.0-alpha.2`.
