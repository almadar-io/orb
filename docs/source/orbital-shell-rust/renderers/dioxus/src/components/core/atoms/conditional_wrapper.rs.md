## What this file is for
Lines: 1-10
This file renders the conditional-wrapper pattern, which shows its children only when a declared condition holds and otherwise shows a fallback. The imports include the kernel's Evaluator, SExpression and BindingContextBuilder from orbital_core, so the condition is evaluated by the same engine that runs guards in programs, not by code in the renderer.

## Evaluating the condition
Lines: 11-58
condition_holds takes the props and returns Result of bool or a String error. It requires the props to be an object and uses ok_or to turn a missing Option into an Err; the string literal converts into String through the question mark operator, which applies the From conversion. With no condition, or a null one, it returns true.

Otherwise it needs a context object with formValues and globalVariables, and an optional localVariables defaulting to an empty object and an optional entity object whose entries are merged in. The loop over a fixed array of keys builds an entity map with insert, using ok_or_else with a closure so the error text is only built when needed.

The condition itself arrives as JSON. The code deserializes it into an SExpression through serde_json, builds a binding context with a builder, naming the entity and an active state, and calls Evaluator::new().evaluate_guard. Each failure is mapped into a string through map_err. A builder is a pattern where chained methods fill in a value that build finishes.

```mermaid
flowchart LR
A[props] --> B[entity map]
A --> C[SExpression]
B --> D[Evaluator]
C --> D
D --> E[bool]
```

## The renderer
Lines: 59-101
ConditionalWrapperRenderer is a unit struct with an associated NAME. render calls condition_holds and panics with the error message if it fails, because a malformed condition is a program error and not something to hide. It reads an optional fallback spec and the children.

When the animate prop is true, the output is a div whose class toggles between a visible state and a collapsed one with opacity and max height, so the content transitions. Otherwise rsx emits either the children or the fallback directly, using if and else if let inside the macro. render_spec renders a fallback that is data in the props.

## Tests and use in the crate
Lines: 102-128
One test evaluates two conditions against a render context, one that holds and one that does not, and checks the Result with assert_eq. The registry, defined elsewhere, registers the renderer under the name conditional-wrapper.
