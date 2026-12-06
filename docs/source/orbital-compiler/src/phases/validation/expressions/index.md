# src/phases/validation/expressions

This folder holds the validation rules for the expressions a program is written in. Guards and effects are stored as S-expressions, nested array programs. The `sexpr/` folder checks their syntax, operators, arity and binding references. The `effect/` folder checks what effects such as `set`, `fetch`, `emit` and `persist` do with their arguments and types.

## Where it sits

It is a child of [src/phases/validation](../index.md), inside [src/phases](../../index.md) of [orbital-compiler](../../../../index.md). The validation driver calls both folders, with the effect checks running before the final S-expression pass.

```mermaid
flowchart TD
  table[operator table]
  sexpr[sexpr/]
  effect[effect/]
  driver[validation driver]
  table --> sexpr
  sexpr --> driver
  effect --> driver
```

Arrows point from a thing to the things that use it. The operator table lives in the crate's embedded data, and [operators.rs](sexpr/operators.rs.md) only asks it.

## What it does, in plain terms

The two folders answer two different questions. `sexpr/` asks whether an expression is well formed: is the operator known, does it get the number of arguments it takes, and does each binding reference point at something that exists. `effect/` asks whether an effect makes sense for its trait: do the payload and entity field types fit what the operator needs, and does an emit declare what the effect sends.

Several rules here report the same failure that the evaluators raise at run time, so the program fails before it can run.

## Key concepts

- **S-expression.** The nested array form of a guard or effect. See [sexpr/validate.rs](sexpr/validate.rs.md), which has the traversal and entry points.
- **Arity rule.** How many arguments an operator takes. See [sexpr/arity.rs](sexpr/arity.rs.md).
- **Operator table.** The canonical table lives in the crate's embedded data, and the queries here ask it instead of holding a copy. See [sexpr/operators.rs](sexpr/operators.rs.md).
- **Effect scopes.** The binding types in scope for a transition: the linked entity fields, the event payload and the tick bindings. See the [effect index](effect/index.md).
- **Keyed call.** An async one-shot call whose options carry a key and an emit block. See [effect/keyed_call.rs](effect/keyed_call.rs.md).

## How the code is organised

| Folder | What it holds |
|---|---|
| [`sexpr/`](sexpr/mod.rs.md) | Syntax, operators, arity and binding references: [mod.rs](sexpr/mod.rs.md), [validate.rs](sexpr/validate.rs.md), [arity.rs](sexpr/arity.rs.md), [operators.rs](sexpr/operators.rs.md). |
| [`effect/`](effect/index.md) | Effect checks and the inferred types of expressions. Has its own index. |

## Reading order

1. [sexpr/mod.rs](sexpr/mod.rs.md), for what the folder exposes.
2. [sexpr/validate.rs](sexpr/validate.rs.md), for the traversal.
3. [effect/index.md](effect/index.md), for the larger folder.
4. [effect/operator_args.rs](effect/operator_args.rs.md), for a single rule written start to end.

## For contributors

**Ask the table.** Operator facts come from the one embedded table, and [operators.rs](sexpr/operators.rs.md) holds queries, not data. Nothing is baked into the rules.

**One door for rules.** A new rule needs an owner ruling and starts with the type system and the std lint atoms, as the [validation index](../index.md) explains.

**Tests.** The crate's `tests/` folder has an integration test file per rule. Run `cargo test -p orbital-compiler` with a name filter.
