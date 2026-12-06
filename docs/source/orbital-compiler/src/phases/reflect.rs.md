## What this file is for
Lines: 1-56
This file answers reflection at build time. A behavior/describe effect whose argument is a literal trait value names a trait the build already has, so the compiler can compute the description itself. The effect is then replaced by the emit its success route would have delivered, with the description quoted as the payload. Every runtime already runs an emit, so a program with no host, such as a static site, still gets the answer. It runs on the program a runtime receives, after validation has seen the program as written.

TraitDescriber is a type alias for a plain function pointer that takes a JSON value and an optional path and returns a Result. The describer reads installed packages, so it lives in the binary and is not here. A static DESCRIBER of type OnceLock holds it, and register_trait_describer sets it with let _ = to ignore a second registration. OnceLock is a cell that can be written once and read from any thread.

Described is a private newtype around a HashMap keyed by the JSON text and the parent folder of the source. A fold owns one and drops it, so nothing a build described lives beyond the build. fold_program folds a program and each lazy behavior with the same cache, recursing through fold_program_with. fold_literal_reflection folds one schema with a fresh cache.

```mermaid
flowchart LR
A[fold_program] --> B[fold_program_with]
B --> C[fold_schema]
B --> D[Lazy children]
D --> B
```

## Folding effects in traits
Lines: 57-141
fold_schema walks every orbital and every trait. A let-else skips Reference entries. Arc::make_mut gives a mutable trait definition, cloning it only if other owners share the Arc, which is copy on write. It collects the literal knobs, then edits the state machine through an edit closure and folds each effect of each transition. The closure cannot use the question mark itself, so it stores the result in a variable named folded, built from an immediately called inner closure, and the code returns it afterwards. Tick effects are folded too.

drop_unreachable_failures removes the failure route of a describe that was answered, because an answered describe cannot fail. It only removes events that are internal in scope and that nothing else in the trait fires. The local closure fires checks effects, ticks and listens, using the mentions helper. External failure events stay, since other traits may hear them. The removal uses retain on emits, listens and transitions.

mentions is a recursive match over SExpression that checks whether a string equal to the event occurs anywhere in an expression.

## Finding and answering describes
Lines: 142-247
LiteralKnobs is a type alias for a HashMap from the text at-config-dot-knob to a value. literal_knobs picks config fields whose default is a literal trait value. The bool method then, returning an Option, turns the check into an item for filter_map, and the question mark inside the closure early-returns None for fields with no default.

fold takes an expression and walks it. It first computes the failure route, then asks answer for a replacement. On a hit it replaces the expression in place through the mutable reference and records the failure event. Otherwise it recurses into array items or object values with try_for_each, which stops at the first error.

failure_route digs through the shape of the effect with a chain of and_then calls to find the failure event name. answer does the same for the success name, then gets the describer from the static, turning a missing one into an error with ok_or_else. It converts the trait value to JSON, calls describe_once and builds the result. With no success route it returns a plain do, since nothing observes the answer. Otherwise it builds an emit with a result payload wrapped by quote_expr, which keeps at-signs inside the answer as data.

```mermaid
sequenceDiagram
fold->>answer: expression
answer->>describe_once: trait value
describe_once->>Describer: describe
Describer-->>fold: emit expression
```

## Cache, literals and errors
Lines: 248-292
describe_once looks up the key made of the JSON text and the source's parent folder. A hit returns a clone, and a miss calls the describer function pointer, maps its error to a reflection error and stores the answer. The comment explains why: a site names the same trait from many pages and each answer resolves a whole behavior.

is_literal_trait_value requires an object with string fields behavior and trait, and every value literal. is_literal rejects strings starting with an at-sign, which are bindings, and arrays that start with an operator name, which are calls. reflection_error wraps a message in the CompilerError::Reflection variant, defined in the parent module.

## Tests and use
Lines: 293-562
The tests register a stub describer that records calls and returns a fixed description. They check that a literal describe becomes an emit with a quoted result, that unreachable internal failure routes are dropped while external ones and fired ones stay, that describes inside control forms are folded, that values known only at runtime are left alone, that a knob with a literal default folds, that a failing description fails the build, and that one fold describes the same literal once but a second fold describes again. The last test checks that a program and its lazy behavior share one fold.

The phases module calls fold_literal_reflection before resolving to OIR, and the lazy module calls fold_program for programs a runtime receives.
