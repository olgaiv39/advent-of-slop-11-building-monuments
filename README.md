# Warszawa czeka / Warsaw Is Waiting

[Polska wersja](https://olgaiv39.github.io/advent-of-slop-11-building-monuments/?lang=pl) · [English edition](https://olgaiv39.github.io/advent-of-slop-11-building-monuments/?lang=en) · [Advent of AI Slop, Day 11](https://advent-of-slop.quesma.com/day/11/)

An independent transport observatory and architectural monument to five Warsaw projects. Compare an offline map, project dossiers, published schedule revisions and a hypothetical commuter scenario. Explore the five-column monument or download a localized PNG poster. Column height represents time since the earliest public record identified for that scope.

## Data

The [source register and methodology](https://olgaiv39.github.io/advent-of-slop-11-building-monuments/?lang=en#/sources) distinguish official operator and district records from contemporary or retrospective reporting. Key records include the [Tramwaje Warszawskie annual report](https://2025.raport-roczny.tw.waw.pl/inwestycje/plany-inwestycyjne-kolejne-projekty/), [Warszawa 19115](https://warszawa19115.pl/pl/-/budowa-tramwaju-na-ul-modlinskiej) and [Metro Warszawskie](https://metro.waw.pl/metro-warszawskie/linia-m3/aktualnosci-m3/). Sources were checked on 21 December 2026.

The basemap uses [OpenStreetMap data under ODbL](https://www.openstreetmap.org/copyright), obtained from the [Geofabrik Mazowieckie extract](https://download.geofabrik.de/europe/poland.html). The source data and extraction script are available, and the same ODbL applies to the derived OSM geography stored here. Project geometries are indicative interpretations of cited public corridors. The map shows the location of the permanent Winnica interchange separately from the active terminus. Unverified sections, including the eastern tail of the Zielona Białołęka corridor and the M3 depot branch, are omitted. Designs and schedules may change between source checks. The map contains no live service feed.

## Development

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
```

TypeScript and Vite serve a static site with SVG for cartography and the monument, and Canvas for PNG export. No runtime dependencies or external tile requests. Browser tests use Playwright installed in a separate tooling directory. Set `NODE_PATH` to its `node_modules` and `PLAY_URL` to the built site. Set `CAPTURE=1` for screenshots and the 1200 × 630 social preview.

To add a project, register the official and archival sources in `src/data.ts`, add a stable project ID with Polish and English facts and dated citations, and add matching features in `public/geo/projects.geojson`. Keep documented stage, timing, geometry confidence and historical alternatives independent. Review the sculpture footprint and project-order labels if the number of columns changes. The offline basemap can be reproduced with `scripts/osm_extract.py` from the extract noted in `public/geo/osm-snapshot.txt`.

## How it was made

Codex (GPT-6) researched, wrote and implemented the atlas. The monument and skyline are original SVG drawings. The skyline studies reference [Go To Warsaw](https://go2warsaw.pl/en/warsaw-is-soaring-the-capitals-tallest-buildings-and-their-incredible-stories-from-the-middle-ages-to-the-present-day/) and [Varso Tower](https://varso.com/en/location/amenities/stories-news/news-list/see-how-varso-tower-got-its-spire). Token totals were unavailable.

## Docker

Run `docker compose up --build` to serve the production build locally. See the [Docker guide](docs/docker.md) for the port, development and validation commands.
