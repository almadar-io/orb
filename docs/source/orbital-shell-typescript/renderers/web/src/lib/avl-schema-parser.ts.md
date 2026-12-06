## What this file is for
Lines: 1-40
This file holds pure functions that turn an OrbitalSchema into plain data for each zoom level of the Cosmic Zoom visualization: application, orbital, trait and transition. All types come from core. Together with avl-event-wires, it is the data side of the AVL diagrams; the layout and drawing code uses the shapes it returns.

It imports many schema types, renderUiEntriesOf from core's patterns module, getStdOperatorMeta from the std registry and traitEventWires. SerializedEffect is an intersection type: a JsonObject joined with an object type that has a type string, a list of expression arguments and an optional glyph. Intersecting with JsonObject keeps it JSON-compatible.

## View-model types
Lines: 42-152
Each interface describes what one zoom level needs. ApplicationOrbitalData has a name, entity name, field count, persistence, trait and page names and a position. CrossLink names an emitter and a listener orbital and trait and an event. ApplicationLevelData holds the orbitals and links. FieldInfo, OrbitalTraitInfo, OrbitalPageInfo and ExternalLink extend JsonObject so they stay serializable. OrbitalLevelData holds the entity, traits, pages and external links.

TraitStateInfo, TraitTransitionInfo and TraitLevelData describe a state machine: states with initial and terminal flags that may be null, transitions with a from, to, event, a guard that is an expression or null, effects and an index. ExprTreeNode is a tree with a label, a type of operator, literal or binding, and optional children. SlotTarget and TransitionLevelData describe one transition for the detail view.

## Helpers that tolerate loose schemas
Lines: 154-259
getEntity handles three shapes: a string name, an entity call, which the code detects with the in operator on the key extends, and a full entity. Each returns a name, fields and persistence defaulting to runtime. getTraits and getPages normalize strings and ref objects into full objects with type assertions. Small accessors getStateMachine, getStates, getTransitions, getEvents, getEmits and getListens default missing arrays to empty ones with the nullish operator.

jsonEffects views a transition's effects as JSON values. parseEffectType turns an effect array into a SerializedEffect, using array destructuring with a rest element to split the operator from its arguments. The glyph comes from the std registry's operator metadata or from a map of described glyphs. exprToTree turns an expression into an ExprTreeNode recursively: arrays become operator nodes, strings starting with an at sign become bindings, and everything else becomes literals.

## Application and orbital levels
Lines: 261-382
parseApplicationLevel returns empty data for a schema with no orbitals, a guard added after a past bug. It places orbitals in a centred grid inside a 600 by 400 box using the ceiling of the square root for columns, and builds the orbital list. Cross links come from traitEventWires: it skips wires inside one orbital and removes duplicates with a Set keyed by emitter, listener and event.

parseOrbitalLevel finds one orbital by name and returns null if it is absent. It maps entity fields to FieldInfo, traits to counts of states, events and transitions plus their emits and listens, and pages to routes. External links come from the wires again: an outgoing link when this orbital emits, an incoming one when it listens.

```mermaid
flowchart LR
A[OrbitalSchema] --> B[parseApplicationLevel]
A --> C[parseOrbitalLevel]
A --> D[parseTraitLevel]
D --> E[parseTransitionLevel]
```

## Trait level
Lines: 384-498
traitTransitionRenderUi returns, for each transition of a trait, its render-ui entries, indexed like the transitions of parseTraitLevel. A comment says it is kept apart because the entries are the schema's own typed pattern objects and not the JSON view. parseTraitLevel finds the orbital and trait and calls traitLevelFromTrait.

ProgramTrait pairs an orbital, a trait and its level data. programTraits uses nested flatMap calls to list every trait with a state machine; returning an empty array for a trait with none removes it, and returning a one-item array keeps it. traitLevelFromTrait builds trait data and returns null with no machine. traitLevelFromDescription does so from a described trait, passing glyphs. traitLevelFromMounted converts a mounted trait: a transition from several states becomes one entry per state sharing its index, and guards and effects are empty because the mounted answer does not carry them.

traitLevelOf is the shared builder. It maps states with nullish defaults, and transitions with an index from the map callback and effects parsed by parseEffectType.

## Transition level
Lines: 500-539
parseTransitionLevel gets the trait data and the transition by index, returning null if either is missing. The guard becomes an expression tree when it is not null; the loose comparison to null also catches undefined. Each effect becomes a tree by rebuilding an array of its type and arguments. Slot targets come from the render-ui effects: the slot is the first argument or main, and the pattern is the type field of the second argument when it is an object, with unknown as the fallback, using assertions on the JSON value. The AVL views call these parsers when a user zooms.
