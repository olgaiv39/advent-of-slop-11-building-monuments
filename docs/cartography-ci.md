# Warsaw cartography inputs and reproduction

The browser and Pages checks serve the committed [Warsaw basemap](../public/geo/basemap.geojson) offline under the repository subpath. The published file is 856,617 bytes, with SHA-256 `3b1f8be3276b30fd96f1503ac9a7cd436c2a8977c0925515b0ad518b36254df9`. The [snapshot record](../public/geo/osm-snapshot.txt) identifies its OpenStreetMap source and license.

## Original inputs

- Source: [Geofabrik Mazowieckie regional extract](https://download.geofabrik.de/europe/poland/mazowieckie.html), with regional replication sequence 4071 and timestamp `2026-12-20T21:21:20Z`.
- The original PBF header reported `osmium/1.16.0` as its generator. The regional input was 304,231,102 bytes. The raw PBF checksum and exact extractor dependency versions were not recorded. A current regional download represents a different snapshot.
- The outer clip is `20.88,52.17,21.17,52.40` in longitude, latitude degrees. The [extractor](../scripts/osm_extract.py) applies narrower bounds of `20.900,52.187,21.148,52.385` for features and simplifies geometries in degrees. Its named-road JSON is a separate review output from the basemap.
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supply the mapped data under the Open Database License. The repository's [project geometry](../public/geo/projects.geojson) is maintained separately.

## Regenerate in an isolated directory

Use `osmium-tool` and a Python environment with `osmium` and Shapely installed. Set `REGION_PBF` to an absolute path to a regional extract obtained under its source terms. Record the input checksum, header and tool versions alongside any new review output.

```sh
repo="$(pwd)"
work="$(mktemp -d)"
mkdir -p "$work/public/geo"
osmium fileinfo "$REGION_PBF"
shasum -a 256 "$REGION_PBF"
osmium --version
python3 -m pip show osmium shapely
osmium extract -b 20.88,52.17,21.17,52.40 -s smart \
  "$REGION_PBF" -o "$work/warsaw.pbf"
(cd "$work" && python3 "$repo/scripts/osm_extract.py" "$work/warsaw.pbf")
shasum -a 256 "$work/public/geo/basemap.geojson" "$work/geo-references.json"
cmp "$work/public/geo/basemap.geojson" "$repo/public/geo/basemap.geojson"
```

Successful comparison to the committed file verifies byte equality. Independently review geometries, named-road references and attribution before any future data update. CI and releases use the committed data, so they require no upstream extract or Python GIS packages.
