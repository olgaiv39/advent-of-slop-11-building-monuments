# Cartography inputs and CI

The production browser fixture serves the committed Warsaw atlas and its attribution from the Pages subpath. The archived `day11-cartography` branch contains a separate Geofabrik extraction workflow. It requires the public Mazowieckie regional PBF, `osmium-tool`, Python `osmium` and Shapely, and it clips the extract before generating the basemap and named-road references.

The historical workflow used a mutable upstream download and unpinned converter dependencies. A separate data migration should preserve the original snapshot metadata, record input checksums and tool versions, and review the named-road material and attribution before replacing any shipped geometry. The historical branch is the reference for that migration.

[Archived cartography workflow](https://github.com/olgaiv39/advent-of-slop-11-building-monuments/blob/1770c4198f6f2d3833df5e51efea1844feadc3fa/.github/workflows/cartography.yml)
