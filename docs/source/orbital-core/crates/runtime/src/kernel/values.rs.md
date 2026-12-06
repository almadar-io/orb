## What this file is for
Lines: 1-12
This module holds conversion helpers between runtime values and S-expressions, plus a helper for the pairs a client dispatch already delivered. It sits inside the kernel directory of the runtime crate and begins with a glob import of the parent module, so it shares the kernel's types such as Value, SExpression, HashSet and ClientDispatch without naming each one.

## already_delivered_from
Lines: 13-37
already_delivered_from takes a reference to a ClientDispatch and returns a HashSet of trait and event string pairs. It first maps over the events the dispatch's own outcomes emitted, building a pair from each event's source trait and event name. The source is an Option, and and_then with unwrap_or_default turns a missing trait into an empty string, a chain of combinators in place of nested matches.

Then, if server legs exist, the seed pair of the dispatch is inserted, and each leg with a target trait adds its own pair. The goal, per the comment, is that a live-push echo of an event this client already ran does not run twice. The clones are needed because the set owns its strings while the dispatch is only borrowed.

```mermaid
flowchart LR
A[ClientDispatch] -->|emitted_events| B[pair set]
A -->|seed| B
A -->|server_legs| B
```

## value_to_sexpr
Lines: 39-53
value_to_sexpr is visible only inside the parent module. It converts a Value to an SExpression with try_from, which can fail, so it returns a Result with the core base EvalError. A nested function named finite is defined inside it and walks the expression recursively with match: a non-finite number becomes Null, and arrays and objects are visited through iter_mut and values_mut with for_each. This mirrors the JSON round trip it replaces, where NaN and infinity read back as null. The question mark operator propagates the conversion error.

## sexpr_to_value
Lines: 55-76
sexpr_to_value is crate-visible and turns an SExpression into a Value for seeding instances. It is a match over every SExpression variant: strings, numbers, booleans, null, arrays and objects. Arrays first strip a literal list marker, a function defined in the base crate, then recurse through map and collect. Objects build a ValueMap by collecting key and converted-value pairs, showing that collect is generic over the target collection type.

```mermaid
flowchart LR
A[SExpression] -->|sexpr_to_value| B[Value]
B -->|value_to_sexpr| A
```

The rest of the crate uses these helpers where the kernel seeds instances and applies server responses; those call sites are defined elsewhere.
