# Contributing

Start with the [development guide](docs/development.md). Open a focused pull request against main. Describe the affected behaviour and attach validation evidence. The repository owner handles merging and branch cleanup.

For container-based contributions, see the [Docker guide](docs/docker.md).

### Map snapshots

The two GeoJSON files are independent static release snapshots. If an
authoritative dataset changes, update its SHA-256 in `src/map-data.ts` in
the same release and run the map tests. Feature records have no stable IDs
or shared version marker. A partial response can supply an initial layer,
with exact rendering duplicates skipped in order. A layer stays on that
first usable response until the release snapshot is verified. This lets a
verified snapshot replace the whole layer, including deliberate removals.
Serve the build over HTTPS or loopback HTTP for browser digest verification.
