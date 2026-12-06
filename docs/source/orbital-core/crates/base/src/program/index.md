# crates/base/src/program

This folder is what a program is, as data. It holds the schema types that read a `.orb` file, the IR that code generators read, the runtime `Value` every operator takes and returns, the type checker's signatures and the one type-compatibility rule. It is the largest folder of `core-base`.

## Where it sits

`program/` is a folder of [`core-base`](../index.md). Its parent is the crate root. Almost every other folder uses it: `contract/`, `wire/`, `lang/` and `host/` all speak in its values and schema types, and `core-eval`, `core-runtime`, `orbital-lolo` and `orbital-compiler` build on them.

```mermaid
flowchart TD
  schema[schema]
  ir[ir]
  value[value]
  signature[signature]
  compat[type_compat]
  others[wire · contract · lang · host]
  schema --> ir
  value --> ir
  ir --> signature
  ir --> compat
  schema --> others
  value --> others
```

Arrows point from a thing to the things that use it. See the [orbital-core overview](../../../../index.md) and the sub-folder indexes [`schema/`](schema/index.md) and [`ir/`](ir/index.md).

## What it does, in plain terms

A program starts as JSON in the shape the [`schema/`](schema/index.md) types describe: orbitals, entities, traits, pages and S-expressions. After validation and resolution it becomes the OIR in [`ir/`](ir/index.md), which backends turn into code. While it runs, every guard and effect computes a `Value`, defined in [`value.rs`](value.rs.md).

Two folders support the type checker. `signature/` reads the operator table's type language and resolves type variables, since the language has no generic types. `type_compat/` answers whether a value's type may be assigned to a declared field type, for the parser and the compiler alike.

The remaining files are small utilities for programs and values: interning, shared entities, JSON reading and writing, slot classification, number widths and stable ids.

## Key concepts

- **Value.** The runtime result of an S-expression. Other files read it from and write it to serde types without a JSON tree in between.
- **Interning.** Equal strings and equal expression subtrees share one allocation while a program is read.
- **`SharedEntity`.** How the kernel holds a trait's `@entity` value, with each field behind its own `Arc`.
- **Def refs.** A repeated expression subtree written once and referenced afterwards.
- **Number width.** A checked range over `int` and `number`, from `i8` to `u64`, `f32` and `f64`.
- **Slot.** The kind of UI target a `render-ui` effect names, such as `main` or `modal`.
- **Stamp.** A stable id given to every authored node, with in-file name references resolved to id edges.
- **Held memory.** A count of the bytes of value data a table holds.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`schema/`](schema/index.md) | Rust types for the `.orb` schema and the `SExpression` tree. |
| [`ir/`](ir/index.md) | The OIR: expressions, effects, types, step blocks, validation, printing. |
| [`signature/`](signature/mod.rs.md) | The reader and resolver of the operator table's type language: [`bind.rs`](signature/bind.rs.md), [`resolve.rs`](signature/resolve.rs.md), [`shapes.rs`](signature/shapes.rs.md). |
| [`type_compat/`](type_compat/mod.rs.md) | The type-compatibility predicate: [`relation.rs`](type_compat/relation.rs.md), [`compat_type.rs`](type_compat/compat_type.rs.md), [`qualified.rs`](type_compat/qualified.rs.md). |
| [`value.rs`](value.rs.md) | The runtime `Value`. |
| [`value_serialize.rs`](value_serialize.rs.md), [`value_deserialize.rs`](value_deserialize.rs.md), [`value_key.rs`](value_key.rs.md) | Writing a `Value` from serde, reading a typed value out, and a structural key. |
| [`json_value.rs`](json_value.rs.md) | The kernel's JSON boundary, with a depth limit every host shares. |
| [`intern.rs`](intern.rs.md), [`def_refs.rs`](def_refs.rs.md), [`shared_entity.rs`](shared_entity.rs.md), [`held.rs`](held.rs.md) | Sharing and counting memory. |
| [`slots.rs`](slots.rs.md), [`stamp.rs`](stamp.rs.md), [`num_width.rs`](num_width.rs.md) | Slot kinds, stable ids and number widths. |

## Reading order

1. [`value.rs`](value.rs.md), the type everything speaks in.
2. [`schema/index.md`](schema/index.md), for the authored shape of a program.
3. [`ir/index.md`](ir/index.md), for the resolved shape backends read.
4. [`signature/mod.rs`](signature/mod.rs.md), for how operator types are checked.
5. [`type_compat/mod.rs`](type_compat/mod.rs.md), for the assignment rule.
6. [`intern.rs`](intern.rs.md) and [`shared_entity.rs`](shared_entity.rs.md), for how memory is kept small.

## For contributors

**One predicate for compatibility.** [`type_compat/mod.rs`](type_compat/mod.rs.md) is the one place that answers whether a type may be assigned to a field. Both the lolo parser and the compiler call it. Do not write a second one.

**No generic types.** [`signature/mod.rs`](signature/mod.rs.md) is the one reader of the operator table's types and the one resolver of its type variables. Operators that work over many types declare variables in their signature.

**Mirror TypeScript.** The schema types match the TypeScript `OrbitalSchema` and `@almadar/core`, and files such as [`slots.rs`](slots.rs.md) and [`schema/format.rs`](schema/format.rs.md) have TypeScript twins checked by shared fixtures. Change both sides together.

**Avoid JSON copies.** Prefer [`value_serialize.rs`](value_serialize.rs.md) and [`value_deserialize.rs`](value_deserialize.rs.md) over building a `serde_json::Value`, as a resolved program's JSON copy was found to be about ten times the size of the value.

**Tests.** Test files such as [`signature/tests.rs`](signature/tests.rs.md) and [`type_compat/tests.rs`](type_compat/tests.rs.md) sit beside the code. Run `cargo test -p orbital-core-base` from `orbital-rust/`, filtered by name.
