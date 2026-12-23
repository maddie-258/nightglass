# Nightglass

Night-sky identification web app (PWA). Source lives in `src/`; `python3 build.py` generates `index.html` (installable app) and `dist/artifact.html` (single-page body for the claude.ai artifact).

## Publishing: always do this after changing the app

The app is published in two places, and both must be updated after every change:

1. **GitHub Pages** (the public, shareable, installable app): https://maddie-258.github.io/nightglass/
   Commit the source to `main`. The post-commit hook pushes `main` and runs `./deploy.sh`, which builds the site and force-pushes it to the `gh-pages` branch that Pages serves. To publish without committing, run `./deploy.sh`. `index.html` and `dist/` are generated and git-ignored, so don't commit them.
   GitHub access uses the CLI in `.tools/` (git-ignored) via a repo-local credential helper. Its token has no `workflow` scope, so don't add GitHub Actions workflows.
2. **claude.ai artifact** (private; has Claude identification and the account-synced library): https://claude.ai/artifact/8UoMGudj2CkKAAoW5Tvcrz
   Run `python3 build.py`, then republish `dist/artifact.html` to that URL. Keep the capabilities `sample` (with `images: true`), `db`, `assets` and `user`; the library depends on the last three.

If you change the offline cache behaviour in `sw.js`, bump the `CACHE` name.

## Data files

- `src/bsc.js`: Yale Bright Star Catalogue (stars). `src/ngc.js`: OpenNGC deep-sky objects (CC BY-SA 4.0; keep the attribution).
- `fields.bin`: Gaia DR3 faint stars (G < 13.5) around 451 deep-sky targets, loaded on demand by `src/deepfield.js`. It's committed and copied by `deploy.sh`. claude.ai doesn't serve binary files, so `build.py` also writes a base64 copy, `dist/fields.txt`, which must be published with the artifact: `files: {"fields.txt": "dist/fields.txt"}`. The app reads either.
- The download and conversion scripts were one-off; the raw downloads live in `.tools/` (git-ignored).

## Rules from the user

- Photo enhancement must only brighten: never subtract the sky or light pollution, and never make a pixel darker than the original.
