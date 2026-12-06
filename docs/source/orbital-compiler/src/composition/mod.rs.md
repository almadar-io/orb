## What this file is for
Lines: 1-14
This is the root of the composition module in the orbital-compiler crate. It is a native Rust port of the TypeScript behavior composition logic, used by the compose phase to evaluate behavior/compose, behavior/wire, behavior/detect-layout and behavior/pipe calls embedded in .orb programs. The header says the output must be byte identical to the TypeScript reference, and that drift is a blocker.

## The ToValue trait
Lines: 15-99
ToValue is a crate-private trait with one method, to_value, which consumes self and returns a core Value. It is a conversion trait like From, but local to this module.

Many impls follow. Value returns itself, a borrowed Value clones. str, String and Shared of String build string values. bool becomes Bool, f64 becomes Number, and i32 becomes Int. usize tries try_from into i64 and falls back to a float with map_or. The generic impls show trait bounds: Option of T maps None to Null, Vec of T, borrowed Vec and slices convert each element, and arrays use a const generic N for the length. ValueMap becomes an object.

```mermaid
classDiagram
class ToValue
ToValue <|-- Value
ToValue <|-- String
ToValue <|-- OptionT
ToValue <|-- VecT
```

## The json macro
Lines: 100-119
The json macro is declared with macro_rules and has four arms matched by pattern: an empty object, an object of literal keys with expression values, an array, and a single expression. Each value is cloned and passed through ToValue, so a core Value is built directly with no JSON tree in between. object_value is the helper that turns pairs of key and Value into an object by inserting them into a ValueMap in order, which keeps field order stable.

## Submodules and re-exports
Lines: 120-138
The pub mod lines declare the five submodules: compose_app, compose_behaviors, event_wiring, layout_strategy and pipe. The pub use lines lift the public names to the composition level. These are compose_app_from_files, compose_programs, ComposeAppOptions, compose_behaviors with its input and result types, ComposeError, apply_event_wiring, EventWiringEntry, detect_layout_strategy, LayoutStrategy and pipe_behaviors.

```mermaid
flowchart LR
A[composition mod] --> B[compose_app]
A --> C[compose_behaviors]
A --> D[event_wiring]
A --> E[layout_strategy]
A --> F[pipe]
```

Code in the compiler imports from the composition path rather than from the submodules. The submodules use the json macro and ToValue to build values.
