## What this file is for
Lines: 1-49
This file holds the plan and analysis types, the language-level contracts of the planner pipeline. The header says they were lifted out of another package so both the compiled path and the interpreted path can use the same shapes without depending on it. The file is almost all interfaces, with one runtime guard.

Every import is import type, so nothing here loads at run time. The first group is the clarification system. ClarificationLevel is a union of three string literals. ClarificationCandidate is an interface with an id, label, description and a reason it fits. Clarification carries a level, a scope with optional orbital and trait names, a question, the candidates, a default to use when skipped, and skippable typed as the literal true. A literal type allows only that single value.

## Analysis parameters and results
Lines: 50-130
AnalysisPageOverride and ExtraTraitRef describe overrides for pages and extra traits. ExtraTraitRef extends Pick of TraitReference. Pick builds a type from a chosen set of keys of another type, so this interface reuses seven fields and adds from and as. AnalysisOrbitalParams collects optional fields, persistence, entity name and collection, plus trait overrides as a Record whose values are picks of MakeTraitRefOpts.

AnalysisOrbital describes one planned orbital, with a suggested behavior that may be null, page names as a ReadonlyArray, and overlay and hint fields. ComplexityAssessment has a score and a category union of simple, moderate and complex. AnalysisResult gathers the request, complexity, a route union of direct, direct_with_questions and decompose, the organism and app name, the orbitals, renames, the resulting OrbitalSchema, wiring, layout, theme overrides and pending clarifications. Partial of ThemeDefinition makes every theme field optional.

```mermaid
classDiagram
AnalysisResult --> ComplexityAssessment : complexity
AnalysisResult --> AnalysisOrbital : orbitals
AnalysisResult --> Clarification : pendingClarifications
AnalysisOrbital --> AnalysisOrbitalParams : params
```

## Plan snapshots
Lines: 131-181
SpawnResult records whether one orbital was built, its trait names, an error and a duration. PlanSnapshotStatus is a union of proposed, confirmed, built and failed. PlanSnapshot has schemaVersion typed as the literal 1 and readonly arrays for orbitals, renames, deleted orbitals, earlier built orbitals, spawn results, skipped names and pending clarifications.

isPlanSnapshot is a type guard whose input is RuntimeValue. It checks that the value is a non-null object, then uses the in operator to test each envelope key before reading it. After an in check the compiler knows the property exists. The comment says it checks only the envelope, schema version, status and the roster arrays, not deep contents.

## Compose options
Lines: 182-193
ComposeOptions has optional app name, wiring, a layout that is a LayoutStrategy or the literal auto, and theme overrides. The types here are re-exported by index.ts. The session and workspace operators in the runtime produce and consume these shapes, and isPlanSnapshot guards the WorkspaceContext.writePlan boundary according to its comment.

```mermaid
classDiagram
PlanSnapshot --> PlanSnapshotStatus : status
PlanSnapshot --> AnalysisOrbital : orbitals
PlanSnapshot --> SpawnResult : spawnedOrbitalResults
PlanSnapshot --> ComplexityAssessment : complexity
PlanSnapshot --> Clarification : pendingClarifications
```
