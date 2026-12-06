## What this file is for
Lines: 1-33
This file renders the import-progress pattern for the Dioxus renderer: a row of steps that shows how far an import has come, with optional count badges. Its header comment says it is generated from a template by a script, so changes belong in the template and the file is regenerated.

ImportProgressRenderer is a unit struct with an associated constant NAME. The render method merges a base class with the className prop. The view argument is used later to render badges, and the entity is unused.

## The step pipeline
Lines: 34-88
The current step comes from the step prop and defaults to fetching. Labels come from an optional labels object, and a closure label_for returns a custom label or a default. The pipeline is a fixed array of four pairs of key and default label: fetching, mapping, reviewing and committing.

The finished flag is true for done and failed. The current index is the length of the pipeline when finished, the position of the step in the array otherwise, or minus one for an unknown step. position returns an Option, and map and unwrap_or turn it into a number.

Each step becomes a tuple with an index, a label, a glyph, two class strings and an active flag. A step before the current one gets a check mark, the current step gets a spinning arrow, and later steps get a circle. An end row for done or failed is built as an Option of a tuple.

```mermaid
stateDiagram-v2
[*] --> fetching
fetching --> mapping
mapping --> reviewing
reviewing --> committing
committing --> done
```

## Count badges
Lines: 89-113
badge is a closure that builds a badge spec by hand with a ValueMap. The counts object may hold staged, committed and failed numbers, and each present number becomes a badge with a different variant. get_number returns an Option, so a missing count adds nothing. Casting n as i64 drops the fractional part.

## The markup and use
Lines: 114-140
The output is rsx with a row for the steps and an optional row of badges. The loop puts a thin divider before every step except the first, and the current step gets aria-current set to step. The end row, when present, follows after a divider. Badges are drawn through the registry.

The registry module registers this renderer under import-progress, and import flows give it the step and the counts.

```mermaid
flowchart LR
A[step prop] --> B[current index]
B --> C[step rows]
D[counts] --> E[badges]
C --> F[markup]
E --> F
```
