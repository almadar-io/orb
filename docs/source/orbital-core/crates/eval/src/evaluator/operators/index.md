# crates/eval/src/evaluator/operators

This folder holds every operator the evaluator can run, one file per family, plus the traits they implement and the one table that dispatches a name to its operator. An operator is a named function: arithmetic, string handling, JSON, time, geometry, cryptography and many more. Almost all are pure and return a value or a typed error for every input.

## Where it sits

`operators/` is a folder of [`evaluator/`](../index.md), in [`core-eval`](../../index.md). [`operators.rs`](../operators.rs.md) is its root file. It defines the traits, the helpers that evaluate operands and the core `eval_expr`. The [`Evaluator`](../../evaluator.rs.md), the state machine, the prover and the runtime all reach operators through it.

```mermaid
flowchart TD
  base[core-base]
  traits[operators.rs traits]
  families[family files]
  kind[kind.rs table]
  eval[eval_expr]
  base --> families
  traits --> families
  families --> kind
  kind --> eval
```

Arrows point from a thing to the things that use it. See the [orbital-core overview](../../../../../index.md).

## What it does, in plain terms

When the evaluator meets `["+", 1, 2]`, it looks up `+` and calls that operator with the operand expressions and the binding context. Three kinds of operator exist in [`operators.rs`](../operators.rs.md).

1. A plain operator receives its operands unevaluated and decides how to read them. Form is the default.
2. A strict operator reads every operand as a value and implements a single `apply`. A blanket impl gives it the rest.
3. An owning operator may change an operand in place when nothing else holds it, such as appending to a list.

[`kind.rs`](kind.rs.md) holds `OperatorKind`, an enum with one variant per operator and a match that calls the right zero-sized struct. It replaced a registry of boxed trait objects, so dispatch needs no vtable and no heap allocation. The enum and its arms come from one macro list, so they cannot drift apart. [`arg_types.rs`](arg_types.rs.md) holds the signature table and the run-time check of a value against a declared type.

## Key concepts

- **`Operator`.** The trait every operator implements. It takes the unevaluated operands and the context and returns an `EvalResult`.
- **`StrictOperator`.** An operator that reads all operands as values.
- **`OwningOperator`.** An operator that keeps or changes an operand.
- **`OperatorKind`.** The static dispatch enum in `kind.rs`.
- **Pure and total.** Many families state that they have no side effects and answer every input with a value or a typed error.
- **Parity with JavaScript.** Several families pin exact formulas so the JavaScript and Rust paths match, for example the Penner easing formulas and the Mulberry32 random stream.
- **Kernel-backed operators.** `kernel/*` operators read the running kernel through the `KernelIntrospect` trait, and only when the program holds the grant; `mem/*` reads kernel memory through the `KernelMem` trait; and `jws/verify` is the one place a compact signature is checked.
- **Macros.** Shared declarative macros expand to the repeated argument-count and type checks.

## How the code is organised

| Kind | Files |
|---|---|
| Core | [`operators.rs`](../operators.rs.md), [`kind.rs`](kind.rs.md), [`arg_types.rs`](arg_types.rs.md), [`macros.rs`](macros.rs.md), [`util.rs`](util.rs.md), [`cast.rs`](cast.rs.md) |
| Logic and values | [`logic.rs`](logic.rs.md), [`math.rs`](math.rs.md), [`bit.rs`](bit.rs.md), [`object.rs`](object.rs.md), [`array.rs`](array.rs.md), [`string.rs`](string.rs.md), [`tree.rs`](tree.rs.md), [`row.rs`](row.rs.md) |
| Data formats | [`json.rs`](json.rs.md), [`yaml.rs`](yaml.rs.md), [`xml.rs`](xml.rs.md), [`csv.rs`](csv.rs.md), [`bytes.rs`](bytes.rs.md) |
| Crypto and encoding | [`digest.rs`](digest.rs.md), [`jws.rs`](jws.rs.md) |
| Formatting and language | [`format.rs`](format.rs.md), [`i18n.rs`](i18n.rs.md), [`color.rs`](color.rs.md), [`os_path.rs`](os_path.rs.md) |
| Game and simulation | [`vector.rs`](vector.rs.md), [`geo.rs`](geo.rs.md), [`grid.rs`](grid.rs.md), [`path.rs`](path.rs.md), [`anim.rs`](anim.rs.md), [`ease.rs`](ease.rs.md), [`noise.rs`](noise.rs.md), [`prob.rs`](prob.rs.md), [`signal.rs`](signal.rs.md) |
| Kernel reads | [`kernel.rs`](kernel.rs.md), [`mem.rs`](mem.rs.md) |
| System group | [`system.rs`](system.rs.md) with [`time.rs`](system/time.rs.md), [`validation.rs`](system/validation.rs.md), [`formatting.rs`](system/formatting.rs.md), [`lambda.rs`](system/lambda.rs.md) and [`composition.rs`](system/composition.rs.md) |

## Reading order

1. [`../operators.rs`](../operators.rs.md), for the traits and `eval_expr`.
2. [`kind.rs`](kind.rs.md), for how a name reaches its operator.
3. [`logic.rs`](logic.rs.md), the smallest building blocks: comparison, `if`, `and`, `or`, `let`.
4. [`math.rs`](math.rs.md) and [`array.rs`](array.rs.md), for two typical strict families.
5. [`system/lambda.rs`](system/lambda.rs.md), for `fn`, `quote` and behaviors as values.
6. [`arg_types.rs`](arg_types.rs.md), for the type check of operands.

## For contributors

**Operators are data too.** The operator table in the installed std package is the source for what an operator is called, its signature and its category. The code here must implement what the table lists. [`../../language/language_loader.rs`](../../language/language_loader.rs.md) certifies the loaded table against the real operator set. Adding a new operator needs an owner ruling.

**Add to the right family.** Put a new operator in the family file that owns its subject. Several operators share helpers in [`util.rs`](util.rs.md), such as `deep_equals`.

**Keep operators pure.** Where a family says it is pure and total, return a value or a typed error. Real I/O belongs to a host, not to an operator.

**Match the twin.** Several families have a TypeScript twin tested against a shared vector file, such as [`xml.rs`](xml.rs.md). Change both sides together.

**Tests.** Operator tests mostly live in [`../tests.rs`](../tests.rs.md) and [`../ruling_tests.rs`](../ruling_tests.rs.md). Run `cargo test -p orbital-core-eval` from `orbital-rust/`, filtered by name.
