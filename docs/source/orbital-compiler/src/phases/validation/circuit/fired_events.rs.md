## What this file is for
Lines: 1-36
This file answers one question for the validator: which event names does a composed schema actually produce. It is a single walker that two checks share. One is the declared-but-unfired emit check in emit_payload, the other is the unused emission check in the cross-orbital event wiring pass. Because the two questions are duals, a shared walker means they cannot disagree about the same event.

The module comment explains why the distinction matters. A declared emit that nothing fires is a latent offer from an atom and is noise to report. A declared emit that something does fire, through an emit effect, a rendered action or an itemActions entry, with no listener, is a live wire ending nowhere. The comment also says every name comes from the pattern and operator registries by their kind tags, with no name heuristics. The imports pull in the bus exclusion test, the delivery rejected constant, schema types, the embedded patterns registry and the live_sources helper from the sibling value_walk module.

## FiredEvents and the schema walk
Lines: 37-147
FiredEvents is a struct with two HashSet fields of string pairs, and derive Default gives it empty sets. The first element of each pair is the trait name and the second is the event. by_control holds events named in a render-ui event prop, where a control on screen is wired to fire it. by_effect holds events produced by an emit effect or by an operator emit config. Keying by trait and event fixes a measured false positive where a sibling trait's button credited another trait's same-named event.

The impl block has two query methods. contains_for_trait is compiled only under cfg(test). contains_any_trait ignores the trait and scans both sets with iter().any and a closure, which is the file-scope question that emit_payload wants.

collect_schema_fired_events walks orbitals, then inline traits through a let-else, then transitions, ticks and config defaults, calling collect_fired_with_knobs for each effect or default. A final loop reads listen routes: a listen with a key and a trait or orbital source means the kernel produces the delivery rejected event from the source trait, so it is inserted as an effect. The match with an or pattern binds trait_name from two enum variants.

```mermaid
flowchart LR
A[collect_schema_fired_events] --> B[transition effects]
A --> C[tick effects]
A --> D[config defaults]
A --> E[listen routes]
B --> F[FiredEvents]
D --> F
```

## Knobs and event prop names
Lines: 149-289
literal_knobs reads a trait's config and keeps each knob whose default is a literal, using filter_map over a match with a binding pattern that groups four SExpression variants with an or pattern. The result is an SObject map from knob name to value. fold_knobs rewrites a condition by replacing a string of the form at config dot name with the knob literal, recursing through arrays. strip_prefix and and_then chain Option values so a non-matching string is cloned unchanged.

trait_has_dynamic_event_prop_binding returns true when any render effect binds an event prop to a string starting with an at sign, which means the event name is only known at run time. sexpr_has_dynamic_event_binding is the recursive helper over objects and arrays.

ui_event_prop_names returns a static reference to a HashSet built once. It uses OnceLock inside the function, so the first call runs the closure and later calls get the same set. The set is read from the patterns registry: props whose kind is event, event-ref, event-listen or callback, plus the inner field name of event-list props.

## Collecting fired events
Lines: 291-461
event_map_prop_names builds a second OnceLock set for props of kind event-map, whose values rather than the prop itself are event names, such as a d-pad direction map.

collect_fired_with_knobs is the recursive core. It matches an SExpression. For an array it records an emit form's event by effect, records the event a program dispatch to the calling trait fires using a slice pattern with a rest marker, and scans every options object for an emit block, inserting every string value under it. It then handles an if form specially: when the condition folds to statically false the then branch is skipped, so a dead button does not count as an emitter, but the else branch and the condition are still walked.

For an object, each key that is an event prop name has its value's live leaves collected through value_leaves, and a string that is not a binding and not a bus excluded event is inserted by control. Event map props are read through their values. Every value is then walked recursively.

```mermaid
flowchart LR
A[collect_fired_with_knobs] --> B[emit forms]
A --> C[emit config scan]
A --> D[if with fold_knobs]
A --> E[event prop leaves]
E --> F[by_control set]
B --> G[by_effect set]
```

## Test fixtures and per trait keys
Lines: 463-900
The test module builds schemas two ways: by hand with long struct literals in minimal_schema and bare_trait, and by from_json_value on serde_json::json values. The tests check that a per edge listen makes its source trait produce the delivery rejected event while a bystander does not, and that an edge without a key produces nothing.

Knob tests use a gated search control behind an if on a config knob. An off knob is not produced, an on knob is, and an undecidable knob keeps both branches, which shows the rule never guesses a branch dead. The by_control test proves keying by trait and event: a sibling's rendered EDIT button does not credit another trait's declared EDIT, while contains_any_trait still sees it for the file-scope query.

The dead if branch tests build expressions with a small helper s that wraps a string, showing that an empty string condition is provably false. The program dispatch test shows that only a request addressed to the calling trait fires its event, with several controls that must not. Knob let tests show that value_leaves sees through a declared knob let.

## Leaves and event maps
Lines: 901-912
The tests here check live_sources, which comes from the value_walk module. A false condition leaves only the else value, an undecidable condition keeps both values, and a plain string returns itself. Each test calls value_leaves on an SExpression and compares with a vector of references.

## Event map producers
Lines: 913-952
A control grid node with a directionEvents object of left and right event names is built with the object constructor. The test asserts both STEER events are by control producers. This confirms the event_map_prop_names set is used for the value walk.

## Whole map bindings and crate use
Lines: 953-970
A whole map bound to a config reference cannot be resolved, so the test asserts it is skipped and nothing is inserted rather than crashing. In the rest of the crate, emit_payload calls collect_schema_fired_events and trait_has_dynamic_event_prop_binding, the event wiring pass uses the by_control and by_effect sets, and ui_event_prop_names is shared with the closed circuit lifecycle check.
