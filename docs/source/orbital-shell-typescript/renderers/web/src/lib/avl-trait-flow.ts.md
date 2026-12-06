## What this file is for
Lines: 1-32
This file builds the Flow view of one orbital, level two of the cosmic zoom. It shows the orbital as the units its traits come from: each own trait on its own, each composed behavior as one unit made of its traits plus the render pieces other traits embed, and the event wires between units rolled up from the trait wires the runtime delivers.

It imports types from core and React Flow, isInlineTrait from core, traitEventWires, the DependencyLayer type and layeredGraph. FlowColumn is a union of own and the dependency layers. TraitFlowUnit has an id, a name, a column, the traits that do their own work and the render pieces. TraitFlowEdge has a source, a target and the events between them.

## Naming units
Lines: 34-44
behaviorName takes the trailing part of a uses path, after the last slash, so a path such as std/behaviors/std-browse becomes std-browse, as the compiler resolves imports. flowUnitOf takes a Pick of Trait with only name and sourceBehavior, and returns behavior: plus the behavior name when the trait was composed from one, else trait: plus its name. Pick keeps the function usable with small objects.

traitsOf finds an orbital's trait list and flatMaps each reference: an inline trait is kept, a reference object with a resolved trait contributes that, and anything else contributes nothing. Returning an empty array from flatMap drops an entry.

## Building the flow
Lines: 46-80
traitFlowGraph takes the schema, an orbital name and an optional map from behavior name to dependency layer, defaulting to an empty object. It collects the ids that other traits embed from every trait's traitEmbedIds, into a Set. For each trait it decides whether it is a render piece, meaning its id is in that set. A trait without a source behavior becomes its own unit in the own column. A trait from a behavior goes into a group unit for that behavior, created on first use with the nullish operator and put in a column from the layers map or unknown. The trait name is pushed to the render pieces or the traits list, chosen with a conditional expression.

Edges come from the wires of that one orbital. Each wire's emitter and listener traits are mapped to units, and wires inside one unit or with unknown ends are skipped. They are rolled up in a Map keyed by source and target with a separator character, collecting distinct events. The result lists own units, then grouped units and the rolled edges.

```mermaid
flowchart LR
A[traits of orbital] --> B[own units]
A --> C[behavior groups]
D[trait wires] --> E[rolled edges]
B --> F[units and edges]
C --> F
E --> F
```

## Neighbors and the canvas
Lines: 82-108
flowNeighbors returns, for a selected unit, the set of units that trigger it and the set it triggers, one hop each way, by filtering edges and mapping to the other end. COLUMNS, WIDTH and ROW set the layout: five columns with widths and row settings.

traitFlowCanvas hands the flow to layeredGraph, the same layout used by the dependency graph. Each unit becomes a pill with its column and label, and units outside the own column carry the counts of traits and render pieces, added by a conditional spread. Edges get ids built from their ends, and handles are set to facing. The AVL views elsewhere call traitFlowGraph and then traitFlowCanvas.
