## What this file is for
Lines: 1-19
This module gives the lolo lowering step a small view of the patterns registry. orbital-lolo runs before orbital-compiler, so it cannot import the compiler's embedded registry without a circular dependency. Instead it reads the same registry through the one loader in orbital_core::language_data, backed by the installed @almadar/core package, and exposes only the slice of metadata the level-one checks need. The header says it is kept tiny on purpose, and that a future check needing more should extend the parsed shape here and not reach into the compiler.

The imports are HashMap, HashSet and OnceLock from std, and the patterns function from the base crate's language registry, which returns the registry of patterns. The registry types are defined elsewhere.

## Event-bearing prop names
Lines: 21-66
EVENT_PROP_NAMES is a static OnceLock around a HashSet of strings. A OnceLock is a cell that can be set once and then read from any thread, and get_or_init runs the closure only on the first call. The event_prop_names function returns a static reference to the set, so the registry is walked once.

The doc comment explains that the set holds object-key names that identify a string value as a bus event name, from two sources. Top-level props marked with kind event, event-ref, event-listen or callback contribute their own name, such as action or submitEvent. Props of kind event-list contribute the inner field named by event_field, such as event in an item actions list. The loop goes over every pattern and its props_schema, and matches on the optional kind with as_deref, which views an Option of String as an Option of str. An or-pattern, with the pipe between the string literals inside Some, handles the four top-level kinds. The comment stresses that every entry comes from a registry mark, with no hardcoded backstops or name heuristics, so a typo shows up as a missing entry and the fix belongs upstream.

```mermaid
flowchart LR
A[patterns registry] --> B[kind event or callback]
A --> C[kind event-list]
B --> D[Prop name]
C --> E[Inner field name]
D --> F[EVENT_PROP_NAMES]
E --> F
```

## Record props
Lines: 68-101
RecordProp is a struct with a flag entity_kind and a list of type names. It describes a prop the registry declares as a single record, whose types include object and never array. entity_kind is true when the prop's kind is entity, meaning it renders the trait's linked entity. A scalar of one of the declared types may also fill it, as in string or object.

RECORD_PROPS is another OnceLock, a HashMap keyed by a tuple of pattern and prop name. record_prop takes borrowed names and returns an Option of RecordProp, building the map on first use by filtering with iterator any calls, then looking the key up and cloning the result. Cloning is needed because the map is static and the function returns an owned value. Tuple keys let one map answer by pair without nested maps.

## Tests and how the crate uses the file
Lines: 103-173
Four tests check the registry's content. They assert that action, submitEvent and cancelEvent are in the set, that the default inner field event is in it, that tabChangeEvent and pageChangeEvent are there from the event-ref plumbing, and that the callback onTabChange is there. The comments say a failure means a registry regression, and the fix is to republish the patterns package, not to add a hardcoded name here.

The sibling check modules and the lowering step call event_prop_names for the reachability check on event names found in render-ui objects, and call record_prop to check that a single-record prop is not given a list. Where those callers live is defined elsewhere in the crate.

```mermaid
classDiagram
RECORD_PROPS --> RecordProp : holds
RecordProp : entity_kind
RecordProp : types
```
