# Development

**CI profile** Interactive

Use Node from `.nvmrc` and pnpm from `package.json` (pnpm@11.5.2). Install dependencies with `pnpm install --frozen-lockfile`. Use `pnpm dev` for local work and `pnpm build` for the production bundle. The build already includes the TypeScript check.

## Checks

- `pnpm test` runs the map decoder and loading tests.

CI validates the compiled HTML, repository-relative entry assets, Advent badge and social preview. Browser checks use Playwright 1.58.2 and the hosted Ubuntu Chrome build (the runner version is logged) at the GitHub Pages repository subpath. Browser checks cover 1440 × 900 and 390 × 844.
- `CAPTURE=1 PLAY_URL="$url" node tests/browser.cjs`

To run the smoke test locally, install `playwright@1.58.2` with npm in a temporary directory, run its `playwright install chromium`, and set `NODE_PATH` to that directory’s `node_modules`. Build the site, copy `dist` into a directory named `advent-of-slop-11-building-monuments` under the HTTP server root, and run `node scripts/ci-browser.cjs http://127.0.0.1:4173/advent-of-slop-11-building-monuments/`. Set `VITE_SITE_URL` to the canonical Pages URL when building for release.

## Map data recovery

The map accepts GeoJSON FeatureCollections. The basemap uses polygon areas, line networks and named point labels. Project features must refer to a known project and source, and use the geometry appropriate for the feature kind. A supplied label may be plain text or a Polish/English pair. Positions must be finite and in geographic range, lines must have at least two positions, and polygon rings must be closed.

Invalid records are omitted individually, in order, and a warning identifies incomplete data. An empty or unusable response leaves any previously usable features in place. Each fully valid layer is cached independently. Retry or return to the map to request only incomplete layers. Project navigation and sources remain available if neither layer loads.

## Review and release

Open a pull request targeting main. Initial topic-branch pushes run the build and model checks. Full browser checks run on pull requests, manual CI, deployment builds and reruns of topic-branch CI. CI evidence is attached to the workflow run. Use the manual CI audit input when reviewing pnpm advisories.

The owner merges after review. Publish runs the shared validation, uploads the tested artifact and deploys from main. The dependent verification job checks the expected release SHA and critical asset hashes after a bounded propagation period. If live verification fails after deployment succeeded, inspect the Pages URL and release marker in the verification log before retrying Publish. Checkout and validation use read-only permissions. The production URL is [Warszawa czeka / Warsaw Is Waiting](https://olgaiv39.github.io/advent-of-slop-11-building-monuments/).
