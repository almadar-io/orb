## What this file is for
Lines: 1-5
This file belongs to the lower module of the eval crate and lowers the effects that talk to the interface: navigate, navigate-back, render-ui, notify and log. It extends NodeLowerer through an impl block with pub(super) methods and imports the parent module's names with use super::*.

## Navigate
Lines: 6-56
resolve_navigate_effect needs at least a path. The path is resolved, the optional second argument becomes params, and an optional third argument must be an object that may carry a crumb. The crumb is read with obj.get, then map to resolve it, then transpose. Transpose turns an Option of a Result into a Result of an Option, which lets the question mark operator propagate an error from inside a map. A third argument that is not an object is an error. The result is a struct-like Navigate variant of OirEffect.

resolve_navigate_back_effect takes no arguments and returns the unit variant NavigateBack, with an error if anything was passed.

## Render-ui
Lines: 58-103
resolve_render_ui_effect takes a slot name and a pattern. The pattern can take three forms. A null clears the slot through a pattern named clear. A string names a pattern type. An object gives a type plus configuration. For the object, the type is read through and_then and falls back to custom with unwrap_or. Every other key is copied into pattern.config after sexpr_to_value converts it, a method defined elsewhere. The chain of if, else if let and else shows how Rust can bind a value only when a pattern matches, and the final else rejects other shapes.

```mermaid
flowchart LR
A[pattern argument] -->|null| B[clear]
A -->|string| C[typed pattern]
A -->|object| D[type and config]
B --> E[render ui effect]
C --> E
D --> E
```

## Notify and log
Lines: 105-139
resolve_notify_effect always returns an error. A comment explains that notify is sugar for render-ui toast, removed during lowering, and that validation should already have rejected it. The method exists so a stale form fails with a clear message instead of a panic. The underscore before args marks the parameter as deliberately unused.

resolve_log_effect needs a message and an optional level. A match on args.get(1) maps no value to Info and uses match guards, such as Some(SExpression::String(level)) if level == debug, to select the level. Any other value produces an error that lists the four legal levels. OirLogLevel is imported inside the function body, a use declaration scoped to where it is needed.

## How the rest of the crate uses it
Lines: 140-140
The dispatcher in the lower module sends each of these effect heads here. OirEffect, OirPattern and OirLogLevel are defined in orbital_core_base, so this file only builds them. The renderer and the evaluator receive the resulting effects later.
