# crates/eval/src/evaluator

This folder evaluates S-expressions, the nested arrays that read as function calls, for guards and computed values. It holds the `Evaluator` type, the binding context where variables are found, a render cache, a trace recorder and all the operator families.

## Where it sits

`evaluator/` is a folder of [`core-eval`](../index.md). Its parent module file is [`evaluator.rs`](../evaluator.rs.md), which re-exports what callers need so they write one path. The [`state_machine/`](../state_machine.rs.md) folder and the `proof/` folder call it, and `core-runtime` builds a binding context and calls it for every guard and effect value.

```mermaid
flowchart TD
  base[core-base]
  operators[operators]
  context[context]
  evaluator[evaluator]
  sm[state_machine and proof]
  runtime[core-runtime]
  base --> operators
  base --> context
  operators --> evaluator
  context --> evaluator
  evaluator --> sm
  evaluator --> runtime
```

Arrows point from a thing to the things that use it. See the [orbital-core overview](../../../../index.md) and the [`operators/`](operators/index.md) index.

## What it does, in plain terms

A caller builds a `BindingContext` with the entity, the payload, the state, the config and the user. It then asks the `Evaluator` to evaluate an expression. The call goes to `eval_expr` in [`operators.rs`](operators.rs.md), which looks the head up in one dispatch table and runs the operator on its operands.

`evaluate_guard` evaluates and then demands a boolean. `evaluate_guards` runs a slice with AND semantics and stops at the first false one. A guard in lowered IR form is converted back to an S-expression first.

Two extras exist for special cases. [`map_memo.rs`](map_memo.rs.md) lets a re-render of a slot run an `array/map` callback only for changed elements. [`trace.rs`](trace.rs.md) records every node of an evaluation when switched on, and costs one relaxed atomic load when off.

## Key concepts

- **`Evaluator`.** A struct with an optional shared LRU cache. The default size is 1000. Caching is not used for expressions with bindings.
- **`BindingContext`.** Resolves `@entity`, `@payload`, `@state`, `@config`, `@user`, `@now` and nested paths such as `address.city`.
- **`BindingContextBuilder`.** Assembles a context one field at a time.
- **`MapMemo`.** The per-slot cache for `array/map` during rendering (EXEC-RENDER-9).
- **Trace.** Per-node entry, value and exit, identified by a structural path.
- **Operator.** A named function over unevaluated operands and a context, dispatched through one static table.
- **Ruling tests.** Tests that pin kernel rulings, such as the declared arity of an operator being a bound.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`../evaluator.rs`](../evaluator.rs.md) | The `Evaluator` type, guard evaluation and re-exports. |
| [`context.rs`](context.rs.md) and `context/` | `BindingContext`, [`builder.rs`](context/builder.rs.md) and [`resolve.rs`](context/resolve.rs.md). |
| [`operators.rs`](operators.rs.md) and [`operators/`](operators/index.md) | The operator trait, the dispatch table and one file per family. |
| [`map_memo.rs`](map_memo.rs.md) | The render cache for `array/map`. |
| [`trace.rs`](trace.rs.md) | The evaluation trace. |
| [`tests.rs`](tests.rs.md), [`ruling_tests.rs`](ruling_tests.rs.md) | The main unit tests and the pinned kernel rulings. |

## Reading order

1. [`../evaluator.rs`](../evaluator.rs.md), for the public face.
2. [`context.rs`](context.rs.md), then [`context/resolve.rs`](context/resolve.rs.md), for where variables come from.
3. [`operators.rs`](operators.rs.md), for the trait and `eval_expr`.
4. [`operators/index.md`](operators/index.md), then one family file such as [`operators/math.rs`](operators/math.rs.md).
5. [`trace.rs`](trace.rs.md) and [`map_memo.rs`](map_memo.rs.md), for the two optional extras.

## For contributors

**One evaluator.** The evaluator here is the only one. A host never evaluates an expression, filter or policy. It asks the kernel.

**Tests are one line per case.** Most tests in [`tests.rs`](tests.rs.md) parse a JSON S-expression, evaluate it and compare with a `Value`. Add cases in that style. If you pin a kernel ruling, add it to [`ruling_tests.rs`](ruling_tests.rs.md).

**Keep tracing cheap.** Anything added to `eval_expr` must cost no more than the one relaxed atomic load when tracing is off.

**Run the tests.** Run `cargo test -p orbital-core-eval` from `orbital-rust/`, filtered by name.
