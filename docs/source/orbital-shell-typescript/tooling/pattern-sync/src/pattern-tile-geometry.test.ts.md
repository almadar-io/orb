## What this file is for
Lines: 1-12

This Vitest file checks the pattern tile geometry contract: a finite table of vector shapes used to draw pattern tiles, the same on web and native. It imports readFileSync, join, the test functions, PATTERNS_DIR from the config module, and a source JSON with the import attribute with type json.

At module load it reads two generated files: pattern-tile-geometry.json and patterns-registry.json, both in the patterns directory. It then declares variants as an array whose element type is written inline: a height number and an array of elements, each with a kind string and optional d, cx, cy and r fields. The array comes from Object.values of source.variants. The optional fields in the type reflect that a path has d and a circle has cx, cy and r.

```mermaid
flowchart LR
A[source json] --> B[variants array]
C[generated json] --> D[compare]
E[registry json] --> D
```

## The geometry test
Lines: 14-30

The first test, has the complete finite variant geometry, asserts that source.unit is 100, that there are exactly 14 variants, and that flattening all variants' elements with flatMap gives 233 elements. It then loops over each variant, requiring a height above zero, and over each element. A path must have a truthy d. A circle must have finite numeric cx and cy, using Number.isFinite, and a radius above zero, with r defaulting to zero through nullish coalescing. Any other kind throws an Error. Throwing in the else branch makes an unknown kind fail the test with a clear message.

## The identity test
Lines: 32-36

The second test asserts that the generated file deep-equals the source, and that the geometry attached to the pattern-tile entry in the registry also equals the source. So one table feeds the files and the registry. The writer module, defined elsewhere in this folder, produces them through writePatternTileGeometry.

```mermaid
flowchart LR
A[source] --> B[generated file]
A --> C[registry geometry]
```
