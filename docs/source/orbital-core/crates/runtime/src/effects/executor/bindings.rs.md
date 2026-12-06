## What this file is for
Lines: 1-5

This file adds methods to EffectExecutor that resolve an effect's arguments before it reaches the store: row ids, fetch ids, the nearest search, offsets, limits, ordering and persist data. It is a child module of the executor, so it starts with a use of everything from the parent. An impl block here extends the same struct that the parent file declares, which is how Rust lets one type's methods live in several files.

All the methods are pub(super), visible to the executor module and its other children but not outside. Each returns a Result with a String error, so failures are reported to the effect that called them.

## Resolving ids
Lines: 6-63

resolve_id takes an optional id string and a binding context. A value that does not begin with an at sign is returned as it is. A binding is resolved through the context. A string result is returned, a number is turned into an integer string if it has no fraction, and anything else is an error. An unresolved binding is also an error. The comment explains the history: it used to return the raw sigil, so a missing binding surfaced later as a confusing missing row error. Failing loudly at the place of the mistake is the lesson.

resolve_fetch_id handles an id that is a Value and could be a full expression. A plain string goes to resolve_id. Anything else is converted to an SExpression with try_from, evaluated by a fresh Evaluator, and accepted only if it gives a string, an integer or a whole number. So an expression can never quietly widen a fetch to the whole collection.

## The nearest search and paging
Lines: 65-148

resolve_nearest reads the nearest option, an object with field, vector and k, each evaluated at execution time. It refuses to combine with id, orderBy, offset or limit. A local closure called member looks up and evaluates one key, returning a Result. The function then uses let-else to check the types: the field must be a string and the vector an array. It collects the vector into Result of Vec of f64 by mapping each item, where collect gathers the Results and stops at the first error. k goes through as_int, then usize::try_from, then NonZeroUsize::new, so a zero or negative value becomes an error through the Option chain.

resolve_page_option and resolve_limit share a private page_number method. It evaluates the expression, takes it as a number, and rejects negative, fractional or too large values. An offset of zero is filtered out as nothing to skip, and a limit of zero is an error.

```mermaid
flowchart LR
A[effect argument] --> B[SExpression]
B --> C[Evaluator]
C --> D[checked value]
D --> E[id or page or order]
```

## Ordering and persist data
Lines: 150-247

resolve_order_spec evaluates an orderBy expression to a string, splits it at a colon, and builds a RowOrder with a direction that defaults to ascending. An empty or non-string result means no ordering.

resolve_persist_data runs the data argument through the full evaluator. The comment explains why: a call expression such as an object merge used to survive as a literal array and never ran, so access policies read the raw call array instead of a merged row. A failure now fails the persist, with a message from map_err, and the unevaluated call is never written.

resolve_update_id first resolves the id argument. If that is empty, it reads the id field of the resolved data. If neither exists, it logs a warning and returns the NO_ROW_KEY error, because a write with no key must fail and not land on a row keyed by an empty string. A constant named NO_ROW_KEY_IS_FATAL is set to true, with the old branch kept behind it. The comments say the JS path used to skip the update and still report success, so the two paths gave different wrong answers.

The persist and fetch child modules call these methods when they run an effect. Those callers are in sibling files of the executor.
