# crates/base/src/program/ir

This folder is the Orbital Intermediate Representation, the OIR. It is the resolved form of a program that every code generator and the validator read. It is language-agnostic, has no target-specific fields, serialises to JSON and MessagePack and is meant to be complete and validated by the time it exists.

## Where it sits

`ir/` is a folder of [`program/`](../index.md), inside [`core-base`](../../index.md). It reads the schema types in [`schema/`](../schema/index.md) and the `Value` type of the parent folder. The compiler, the shells and the validator all import from it. [`mod.rs`](mod.rs.md) re-exports eight of its twelve submodules, so code can write `ir::OirExpr`.

```mermaid
flowchart TD
  schema[schema]
  types[types]
  expr[expr]
  effects[effects]
  step[step]
  render[render and literal]
  users[compiler · shells · validator]
  schema --> types
  types --> expr
  expr --> effects
  expr --> step
  types --> render
  effects --> users
```

Arrows point from a thing to the things built on it. See the [orbital-core overview](../../../../../index.md).

## What it does, in plain terms

The pipeline is: the `.orb` schema is parsed, validated, enriched and resolved into the OIR, and then a backend writes generated code. This folder defines the middle of that line.

The IR has a module (`OirModule`) of entities, traits and pages. Guards and values are `OirExpr`. What a transition does is a list of `OirEffect`. For code generators, [`step.rs`](step.rs.md) lowers one expression into basic blocks. [`render.rs`](render.rs.md) turns an `OirType` into a type in a target language, and [`literal.rs`](literal.rs.md) does the same for default values. [`validation.rs`](validation.rs.md) checks a module and reports every problem at once, as data.

## Key concepts

- **`OirModule`.** The top-level IR value, defined in [`types.rs`](types.rs.md).
- **`OirType`.** The type of a field, payload or value, shared by every shell and the validator.
- **`OirExpr`.** The parsed form of a guard or effect value.
- **`OirEffect`.** An action that changes state or talks to the outside, such as set, persist, call a service or navigate.
- **`StepModule`.** The block form of one expression: functions made of basic blocks, with lambdas lifted out.
- **Layout.** How compiled code holds a value of each type. A type with no fixed kind is `Boxed`.
- **Embedded trait.** A trait referenced by `@trait.name` from a sibling `render-ui` effect, which paints only inside the sibling's frame.
- **Gated trait.** A trait that only gated pages render, started once the viewer is authenticated.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`mod.rs`](mod.rs.md) | Declares the submodules and re-exports most of them. |
| [`types.rs`](types.rs.md) and `types/` | `OirModule` plus [`entity.rs`](types/entity.rs.md), [`oir_type.rs`](types/oir_type.rs.md), [`page.rs`](types/page.rs.md), [`traits.rs`](types/traits.rs.md), [`transition.rs`](types/transition.rs.md), [`shape.rs`](types/shape.rs.md), [`value.rs`](types/value.rs.md). |
| [`expr.rs`](expr.rs.md) | The expression type. |
| [`effects.rs`](effects.rs.md) and `effects/` | The effect type, with [`classification.rs`](effects/classification.rs.md), [`constructors.rs`](effects/constructors.rs.md) and [`walk.rs`](effects/walk.rs.md). |
| [`step.rs`](step.rs.md) and `step/` | The step IR, [`lower.rs`](step/lower.rs.md) and the symbols compiled code calls in [`abi.rs`](step/abi.rs.md). |
| [`pretty.rs`](pretty.rs.md) and `pretty/` | A text printer, split into [`decls.rs`](pretty/decls.rs.md), [`exprs.rs`](pretty/exprs.rs.md) and [`effect_writer.rs`](pretty/effect_writer.rs.md). |
| [`render.rs`](render.rs.md), [`literal.rs`](literal.rs.md), [`layout.rs`](layout.rs.md), [`cycle.rs`](cycle.rs.md) | Type and literal rendering, machine layouts and boxing of self-referential records. |
| [`validation.rs`](validation.rs.md) | Correctness checks over an `OirModule`. |
| [`embedded_traits.rs`](embedded_traits.rs.md), [`gated_traits.rs`](gated_traits.rs.md) | Trait sets shared by every shell. |

## Reading order

1. [`mod.rs`](mod.rs.md), for the pipeline and the list of submodules.
2. [`types.rs`](types.rs.md), then [`types/oir_type.rs`](types/oir_type.rs.md), for the module and its types.
3. [`expr.rs`](expr.rs.md), for guards and values.
4. [`effects.rs`](effects.rs.md), for what a transition does.
5. [`step.rs`](step.rs.md), then [`step/lower.rs`](step/lower.rs.md), for the block form.
6. [`render.rs`](render.rs.md) and [`validation.rs`](validation.rs.md), for what a backend does with it.

## For contributors

**One walk per concern.** [`render.rs`](render.rs.md) exists because each shell hand-wrote its own recursive match over `OirType` and the copies drifted. Add a new target language by supplying its small set of choices, not a new walk. The same holds for [`cycle.rs`](cycle.rs.md): one rule, read by the Swift shell and the native renderers.

**No target fields.** The OIR stays language-agnostic. Do not add a field that only one backend reads.

**Derived, not hand-written.** The step symbols in [`step/abi.rs`](step/abi.rs.md) come as data from the installed operator table. An operator in form mode gets none. Change the table, not the file.

**Adding an effect.** Add its variant and constructor in [`effects.rs`](effects.rs.md) and [`effects/constructors.rs`](effects/constructors.rs.md), classify it for client and server in [`effects/classification.rs`](effects/classification.rs.md), and teach [`effects/walk.rs`](effects/walk.rs.md) to find its bindings.

**Tests.** Tests live beside the code, for example [`effects/tests.rs`](effects/tests.rs.md) and [`types/tests.rs`](types/tests.rs.md). Run `cargo test -p orbital-core-base` from `orbital-rust/`, filtered by name.
