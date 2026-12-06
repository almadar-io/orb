## What this file is for
Lines: 1-56
This is the root of the evaluator module in the orbital-core eval crate. It evaluates S-expressions, nested arrays that read as function calls, for guards and computed values. The module doc lists the families of operators the evaluator supports, from arithmetic and logic to array, string, math and control flow, and shows a doctest that evaluates a plus expression to 6. The doctest is code in a doc comment that cargo test compiles and runs, so the documentation cannot go stale.

The file declares four public child modules: context, map_memo, operators and trace. A fifth module, ruling_tests, is compiled only for tests. Then a block of pub use lines re-exports the names callers need: operator_signature, parse_iso and the time types, bake_list_shapes, the BindingContext family, and eval_expr, get_operator and friends from operators. Value and ValueMap are re-exported from the base crate. Re-exporting lets users write one path, evaluator, instead of knowing which file holds each item.

The imports bring in LruCache, OrbitalError, SExpression, a Mutex from the base crate's sync module, NonZeroUsize and Arc. DEFAULT_CACHE_SIZE is 1000.

## The Evaluator type
Lines: 57-131
Evaluator is a struct with one field, an optional shared cache: an Option of Arc of a Mutex of an LruCache from u64 to Value. Arc gives shared ownership across clones, the Mutex gives interior mutability behind a shared reference, and the LRU evicts the least recently used entry. The struct derives Clone, which clones the Arc, so every clone shares the one cache.

Default calls new, which builds an evaluator with no cache. with_cache takes a size, converts it to NonZeroUsize, and falls back to the default size if zero was given with unwrap_or. NonZeroUsize makes a zero capacity unrepresentable, so the LruCache constructor needs no check. with_default_cache is a shortcut.

evaluate takes a borrowed expression and context and calls eval_expr from the operators module. The comment says caching is not used for expressions with bindings because the result depends on the context, so the cache is a placeholder for later. evaluate_guard evaluates, then calls boolean on the value, using the question mark operator twice: the first for an evaluation error and the second for a conversion that fails when the result is not a boolean, with a From conversion into OrbitalError. evaluate_guard_oir takes a guard in lowered OIR form, converts it to an S-expression with to_sexpression and runs the same evaluator. If there is no S-expression form the guard passes. The comment says this keeps consumers from re-implementing evaluation.

```mermaid
flowchart LR
A[Evaluator] --> B[evaluate]
B --> C[eval_expr]
A --> D[evaluate_guard]
D --> B
A --> E[evaluate_guard_oir]
E --> D
```

## Guards, cache and debug output
Lines: 133-182
evaluate_guards runs a slice of guards with AND semantics. It loops and returns false at the first false guard, so later guards are not evaluated. clear_cache locks the cache and clears it, using if let on the option. cache_stats maps the optional cache into an optional CacheStats record, with len and cap. The lock call returns a guard directly, since the Mutex is the base crate's own type rather than the std one, which is defined elsewhere.

Evaluator has a hand-written Debug impl, since LruCache values are not worth printing. It uses debug_struct, which builds a labelled struct output, and shows only whether the cache is enabled. The last line declares a tests module in a separate file.

## How the crate uses this file
Lines: 182-182
This module is the public face of evaluation: other code in the crate and in the runtime builds a BindingContext, calls Evaluator or eval_expr, and reads values back. The context, operators and map_memo modules are in sibling files, defined elsewhere in this folder.
