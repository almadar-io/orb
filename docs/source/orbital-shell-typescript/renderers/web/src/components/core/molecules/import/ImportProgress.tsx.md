## What this file is for
Lines: 1-19
ImportProgress is a molecule that shows where an import job is in its life: fetching, mapping, reviewing, committing, then done or failed. It can also show counts of staged, committed and failed units. The header calls it pure render, and says it composes Box, Badge, Icon and Typography.

## Types and constants
Lines: 21-60
ImportProgressStep is a union of six string literals. ImportProgressCounts has three optional numbers. ImportProgressProps extends A11yProps and has the step, optional counts, and a labels prop typed as Partial of a Record keyed by the step union. Partial makes every key optional, so a caller can override only some labels.

PIPELINE is an array typed with Exclude of done and failed from the step union. Exclude is a built-in type that removes members from a union, so the array can only hold the four running steps. DEFAULT_LABEL_KEYS is a Record that must cover all six steps, and maps each to a translation key.

```mermaid
stateDiagram-v2
[*] --> fetching
fetching --> mapping : next
mapping --> reviewing : next
reviewing --> committing : next
committing --> done : ok
committing --> failed : error
```

## The component
Lines: 62-122
The label helper looks in the labels prop first with optional chaining and falls back to the translated default. currentIndex is the length of the pipeline for done and failed, which marks all four steps complete, otherwise the position of the step found with indexOf.

The pipeline is mapped to fragments. For each step, isComplete means the index is lower than the current one and isActive means it equals it. A connecting line comes before every step but the first. The icon changes from circle, to loader, to check, and the colours change with state. aria-current marks the active step. After the pipeline, when the step is done or failed, one more item is rendered with a check or x icon in success or error colour.

## Counts and use
Lines: 123-140
When counts is provided, badges show the staged, committed and failed numbers, each only when its value is not undefined, so a zero still shows. Labels use translations with a count parameter. The component is exported both as named and default. The import index in the same folder re-exports it with its types. This file does not show who drives the step value.
