## What this file is for
Lines: 1-123

This file defines the trait half of the IR: OirTrait, the state machine and behaviors of one orbital part, plus its states and events. It is a child of the types module and imports the parent's names with a glob.

OirTrait is a large struct with serde rename_all camelCase. Identity fields come first: the name, an optional durable id, and the owning orbital name, which defaults to an empty string through the default attribute so older files still load. Then the source, the linked entity and its id, two optional maps from names to ids that let codegen survive renames, config overrides, the declared config schema and the declared config defaults. The state machine part is states, events, transitions and named guards. The behavior part is ticks, listeners and emits. Further fields hold trait-owned entities, UI slots used, an embedding host trait and an optional declared dispatch mode.

OirDispatchMode is a type alias to crate::dispatch_mode::DispatchMode. The comment explains why: the compiled path and the runtime share one enum rather than two copies, and the variant names stay the same.

```mermaid
flowchart LR
A[OirTrait] --> B[OirState]
A --> C[OirEvent]
A --> D[OirTransition]
A --> E[OirTick]
A --> F[3 more lists]
```

## config_fields and constructors
Lines: 125-194

is_static_value is a private function that decides whether a default is a literal value or something the kernel must evaluate. It matches on OirValue: a string starting with an at sign is not static, an array whose first item is a known operator is not static, and arrays and objects are static only if every item is. Known operators come from the language registry.

config_fields builds one OirField per declared knob, sorted by name. It uses let else to return early with an empty Vec, maps over the schema, copies enum values, looks up a default with and_then and filter, and then matches on the result: a static default sets the field default, and otherwise the field becomes optional. The filter excludes null, sexpr and node knobs. new is the constructor and sets every field to empty or None, with the source as Schema.

## State, entity and dispatch queries
Lines: 196-264

initial_state and find_state search the states. matches_ref and links_entity use the V4 identity rule: when both sides carry ids, compare ids, otherwise compare names. They match on a tuple of two Option values, with a wildcard arm for everything else.

dispatch_mode is a pure lookup of the declared dispatch and takes unused entity and residence arguments, prefixed with underscores. tick_runs_on_client applies the single placement rule shared by the validator, the kernel and the shells: a tick is on the client when it is not background and the trait is not server-awaited. touches_server filters out transitions whose guard is statically false, then checks whether any effect runs on the server given a Residence value defined in another module.

## Browser legs and transitions
Lines: 266-331

browser_leg_events returns a BTreeSet of events whose live transitions run a data effect on a browser-stored entity. It builds two lazy iterator chains, one for transitions and one for ticks, with a tick turned into its event key, and chains them before collecting into a set. find_event and find_guard search by key or name. transitions_from returns impl Iterator with a lifetime a tied to both self and the state argument, plus the move keyword so the closure owns what it needs. The match inside the closure covers the three forms of OirTransitionFrom.

OirTraitSource is a Copy enum, Schema, Library or Inline, with Schema as the derived default.

## States and events
Lines: 333-455

OirState holds a name, initial and final flags, an optional description and an optional time bound in milliseconds for a timeout transition. It has three constructors: new, initial and final_state.

OirEvent holds a key, optional name and description, an optional payload schema, a set of required payload field names, and an optional external input. payload_required_fields is a BTreeSet, so output is ordered. new and with_name build events. payload_fields turns the schema into sorted OirField values, marking a field required only if the author marked it.

How the crate uses it: OirModule holds a Vec of OirTrait, the pretty printer prints states, events and transitions, and shells read the config and dispatch helpers to generate code.

```mermaid
classDiagram
OirTrait --> OirState : states
OirTrait --> OirEvent : events
OirTrait --> OirTraitSource : source
OirTrait --> OirDispatchMode : dispatch
```
