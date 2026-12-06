# crates/base/src/program/schema

This folder holds the Rust types for the `.orb` schema, the authored form of a program. They mirror the TypeScript `OrbitalSchema` and can read `.orb` files. It also holds `SExpression`, the tree that stores every guard, effect and computed value.

## Where it sits

`schema/` is a folder of [`program/`](../index.md), inside [`core-base`](../../index.md). It feeds [`ir/`](../ir/index.md), which is resolved from it, and the other `core-base` folders read its types. [`mod.rs`](mod.rs.md) declares the child modules and re-exports their public items, so the rest of the crate writes one short path.

```mermaid
flowchart TD
  sexpr[sexpr]
  types[types]
  quote[quote and format]
  tools[fingerprint · embed_tokens · row_route]
  ir[ir]
  sexpr --> types
  sexpr --> quote
  types --> tools
  types --> ir
```

Arrows point from a thing to the things that use it. See the [orbital-core overview](../../../../../index.md).

## What it does, in plain terms

A `.orb` file is JSON. [`types.rs`](types.rs.md) and its sub-folder define the structs that file reads into: orbitals, entities, traits, state machines, events, pages, services and themes. Guards and effects inside them are `SExpression` values, arrays whose first item names an operator.

On top of those types sit small tools that more than one crate needs. One prints an S-expression back as `.lolo` text. One finds which traits a trait embeds. One fingerprints a trait so a hash changes only when its behavior does. One parses the routes of row actions. They live here so the lolo crate and the compiler read the same answer.

## Key concepts

- **`SExpression`.** An enum of `Null`, `Bool`, `Number`, `String`, `Array` and `Object`, with shared pointers so equal lists can be one allocation.
- **Orbital.** The unit of a program, defined in [`types/orbital.rs`](types/orbital.rs.md), with imports, lazy pages and expectations.
- **Trait reference.** The inline-or-reference form of a trait, in [`types/traits.rs`](types/traits.rs.md).
- **Quote.** An expression kept as data and not evaluated, encoded as the word `quote` and a canonical JSON body.
- **Fingerprint.** A hash of a trait that ignores labels.
- **Row route.** An action route that is either a literal path or a quoted single-row lambda.
- **Behavior value.** A behavior used as a first-class value, as a trait or orbital object.
- **Embed tokens.** The `@trait` tokens in a trait's body that say which traits it embeds.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`mod.rs`](mod.rs.md) | Declares and re-exports the child modules. |
| [`sexpr.rs`](sexpr.rs.md) and `sexpr/` | The tree, with [`methods.rs`](sexpr/methods.rs.md), [`walk.rs`](sexpr/walk.rs.md), [`convert.rs`](sexpr/convert.rs.md) and [`json.rs`](sexpr/json.rs.md). |
| [`types.rs`](types.rs.md) and `types/` | The schema structs: [`orbital.rs`](types/orbital.rs.md), [`entity.rs`](types/entity.rs.md), [`traits.rs`](types/traits.rs.md), [`state_machine.rs`](types/state_machine.rs.md), [`events.rs`](types/events.rs.md), [`page.rs`](types/page.rs.md), [`services.rs`](types/services.rs.md), [`theme.rs`](types/theme.rs.md). |
| [`format.rs`](format.rs.md), [`quote.rs`](quote.rs.md) | Printing an S-expression as `.lolo` and the quote forms. |
| [`fingerprint.rs`](fingerprint.rs.md), [`embed_tokens.rs`](embed_tokens.rs.md), [`row_route.rs`](row_route.rs.md), [`behavior_value.rs`](behavior_value.rs.md) | Shared helpers used by the lolo crate and the compiler. |

## Reading order

1. [`sexpr.rs`](sexpr.rs.md), for the tree everything is written in.
2. [`types.rs`](types.rs.md), then [`types/orbital.rs`](types/orbital.rs.md), for the unit of a program.
3. [`types/traits.rs`](types/traits.rs.md) and [`types/state_machine.rs`](types/state_machine.rs.md), for the behavior side.
4. [`types/entity.rs`](types/entity.rs.md), for the data side.
5. [`format.rs`](format.rs.md) and [`quote.rs`](quote.rs.md), for printing and quoting.

## For contributors

**Mirror TypeScript.** The structs match the TypeScript `OrbitalSchema`. [`format.rs`](format.rs.md) is the Rust twin of `formatSExpr`, checked by a shared parity fixture, and [`behavior_value.rs`](behavior_value.rs.md) is the twin of a module in `@almadar/core`. Change both sides together.

**Keep authored order.** `SObject` is an `IndexMap`, so lowering and code generation stay deterministic. Do not swap it for an unordered map.

**One walker per fact.** [`embed_tokens.rs`](embed_tokens.rs.md) is shared by the button-reachability check in `orbital-lolo` and the `EmbedGraph` in `orbital-compiler`. Extend it, do not write a second reader of the same tokens. The same holds for [`row_route.rs`](row_route.rs.md), which serves both the compiler's check and the kernel.

**Retired keys.** [`types/traits.rs`](types/traits.rs.md) holds a check for retired trait keys. Add a retired key there.

**Tests.** [`sexpr/tests.rs`](sexpr/tests.rs.md) and [`types/tests.rs`](types/tests.rs.md) cover this folder. Run `cargo test -p orbital-core-base` from `orbital-rust/`, filtered by name.
