## What this file is for
Lines: 1-26

This file defines transitions and what they carry in the IR: guards, ticks, listeners, emits, and the predicted-render tables that let a client draw a skeleton while a server call is pending. It is a child of the types module and imports from_json_value plus the parent's names.

OirTransition is a struct with a from source, a target state, an event, an optional guard expression, a list of effect expressions, and a list of AwaitRender predictions. The comment on await_render says the compiler computes it and it is never authored. The skip_serializing_if attribute with Vec::is_empty leaves it off the wire when empty.

```mermaid
flowchart LR
A[OirTransition] --> B[OirTransitionFrom]
A --> C[AwaitRender]
C --> D[SkeletonNode]
D --> E[SkeletonShape]
```

## Await render rows
Lines: 28-138

AwaitRenderRow is one prediction keyed by the dispatch that leads to it: the requesting trait, the event, the source states or None for any, the trait that will render, the slot and the skeleton. It derives Serialize only, and the serde rename attribute maps trait_name to trait, because trait is a keyword.

await_render_rows_from_resolved reads the same rows from a resolved schema as raw serde_json::Value. It navigates with get and and_then, uses flatten to skip missing levels, and uses let else with continue to skip bad entries. An unreadable prediction logs a warning through tracing::warn with structured fields and is skipped, never guessed. The from value is matched on its JSON shape: a string other than a star, an array of strings, or anything else meaning any state.

SKELETON_VARIANTS is a constant array of nine string slices. SkeletonShape holds a variant and optional rows, columns and fields. SkeletonNode is an untagged enum, either a Shape or a Stack of nested nodes, so serde picks the variant by shape instead of by a tag. AwaitRender names a trait, slot and skeleton.

## Constructors and transition sources
Lines: 140-207

OirTransition::new takes three impl Into of String values and builds a Single source. from_any builds one with source Any. with_guard and with_effects are builder methods that take self by value and return it.

OirTransitionFrom is an untagged enum: a single name, a list of names, or Any renamed to a star. matches uses a match with any for the list case, and a Display impl prints the source as the pretty printer does.

## Guards, ticks and intervals
Lines: 209-319

OirGuard is a named reusable guard with an expression. OirTick is a scheduled behavior with a name, an interval, an optional guard, effects, a priority, and several flags. serde rename attributes map background to runsInBackground and while_visible to whileVisible, and the bool flags are skipped when false using std::ops::Not::not. applies_to lists the states a tick runs in, and at holds a per-row deadline expression.

OirInterval is an internally tagged enum, tag equals type, with Milliseconds, Seconds and Minutes carrying a u64, a unit variant Frame, a Cron with an expression string, and Deadline. to_millis returns Option of u64, and Frame, Cron and Deadline return None because they have no fixed delay.

## Listeners and emits
Lines: 321-434

OirListener describes a cross-trait listen. It has a bare event pattern, optional source trait and orbital with id twins, a source_any flag, an optional guard, an optional payload mapping, a per-row key and the event it triggers. OirEmit declares an event a trait may emit, with a scope and payload fields. OirEventScope is a Copy enum, Internal or External, with External as the default. OirPayloadField holds a name, a type, a required flag and a description.

How the crate uses it: OirTrait holds Vec fields of ticks, listeners, emits and guards, and the module's await_render_rows method flattens the predictions. The interval wire format is checked by the interval_wire_tests file.
