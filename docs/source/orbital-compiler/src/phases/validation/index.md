# src/phases/validation

This folder holds the rules that `orb validate` reports. It checks an `OrbitalSchema` for names, references, types, state machines, the closed event circuit and the UI. Rules are grouped by topic in sub-folders, and one driver in `mod.rs` runs them in a fixed order against a shared context.

## Where it sits

It is a child of [src/phases](../index.md) in [orbital-compiler](../../../index.md). The light structural check in [validate.rs](../validate.rs.md) runs inside compile, and this folder holds the deeper rules. The [inline](../inline/index.md) folder reuses some of its position rules, and the `orb` binary reads its `Report`.

```mermaid
flowchart TD
  rules[rule folders]
  driver[mod.rs driver]
  report[report.rs]
  orb[orb validate]
  rules --> driver
  driver --> report
  report --> orb
```

Arrows point from a thing to the things that use it. Rules report findings with the types in [error.rs](error.rs.md), and [report.rs](report.rs.md) renders them for the text output, the JSON output, the `orb mcp` server and the gate that `orb compile` uses.

## What it does, in plain terms

The driver builds a `ValidationContext` that holds shared lookups: entity names and definitions, trait names and ids, page paths, service names, the schema language and the installed behavior packages. It then runs the phases in order. It collects names first. It then checks entity field defaults, config types, pages, effects, emit payloads, generic types and union arms, render-ui, and finally S-expressions. Each phase merges its findings into the context.

A finding has a severity and an error code. The codes match the TypeScript validation codes of an older package, so tools that read the names keep working. Done for a program means 0 errors and 0 warnings.

## Key concepts

- **ValidationContext.** The shared state every rule reads and adds findings to. Defined in [mod.rs](mod.rs.md).
- **ErrorCode and Severity.** The vocabulary of a finding. See [error.rs](error.rs.md).
- **Report.** One pipeline over a parsed program that returns structured findings for every renderer. Source positions come in through a `SourceLocator` trait, because the parser owns the source text. See [report.rs](report.rs.md).
- **Closed circuit.** Events a program emits must match the events its traits declare. The [circuit](circuit/emit_payload.rs.md) rules compare emitted and declared payloads and work out which events are really produced.
- **Guaranteed payload.** The fields that every producer of an event is certain to set. See [guaranteed_payload.rs](circuit/guaranteed_payload.rs.md).
- **S-expression checks.** Syntax, operators, arity and binding references for the arrays that guards and effects are written in. See the [expressions index](expressions/index.md).
- **Synced vocabulary.** Pattern, service and icon lists copied from a TypeScript source of truth in `ui/sync/`.

## How the code is organised

| Path | What it holds |
|---|---|
| [mod.rs](mod.rs.md) | The context, shared constants, name collection and the driver. |
| [error.rs](error.rs.md), [report.rs](report.rs.md), [value_walk.rs](value_walk.rs.md) | Findings, the report, and the operator lookup that a value walk needs. |
| `circuit/` | [emit_payload.rs](circuit/emit_payload.rs.md), [fired_events.rs](circuit/fired_events.rs.md), [guaranteed_payload.rs](circuit/guaranteed_payload.rs.md), [produced_shape.rs](circuit/produced_shape.rs.md). |
| [`expressions/`](expressions/index.md) | [effect](expressions/effect/index.md) rules for effects and `sexpr/` for S-expression syntax: [mod.rs](expressions/sexpr/mod.rs.md), [validate.rs](expressions/sexpr/validate.rs.md), [arity.rs](expressions/sexpr/arity.rs.md), [operators.rs](expressions/sexpr/operators.rs.md). |
| `identity/` | [user_identity.rs](identity/user_identity.rs.md), the shape of the `@user` binding. |
| `types/` | [config_type.rs](types/config_type.rs.md), [generic_types.rs](types/generic_types.rs.md), [union_arms.rs](types/union_arms.rs.md). |
| `ui/` | [page.rs](ui/page.rs.md), [render_ui_binding.rs](ui/render_ui_binding.rs.md), `render_ui/` ([mod.rs](ui/render_ui/mod.rs.md), [binding.rs](ui/render_ui/binding.rs.md), [node_fields.rs](ui/render_ui/node_fields.rs.md)) and `sync/` ([mod.rs](ui/sync/mod.rs.md), [action_affinity.rs](ui/sync/action_affinity.rs.md), [content.rs](ui/sync/content.rs.md), [icons.rs](ui/sync/icons.rs.md), [services.rs](ui/sync/services.rs.md)). |

## Reading order

1. [error.rs](error.rs.md), for the vocabulary of a finding.
2. [mod.rs](mod.rs.md), for the context and the order of the phases.
3. [types/union_arms.rs](types/union_arms.rs.md), a small, complete rule.
4. [circuit/emit_payload.rs](circuit/emit_payload.rs.md), for a cross-trait rule.
5. [expressions/index.md](expressions/index.md), for expression checks.
6. [ui/render_ui/binding.rs](ui/render_ui/binding.rs.md), for the render-ui binding check.
7. [report.rs](report.rs.md), for how findings reach the user.

## For contributors

**One door for rules.** First ask whether the `.lolo` type system can make the defect impossible. Then read the existing codes (`orb reference codes/<topic>`) and the `std-orb-lint-*` atoms. A new rule is a std lint atom, and no new Rust rule lands without an owner ruling. Some rules already live elsewhere: the ban on generic types is a std lint, as noted in [generic_types.rs](types/generic_types.rs.md), and page path uniqueness is a std lint too, as noted in [page.rs](ui/page.rs.md).

**Do not edit synced files.** The files in `ui/sync/` are synced from a TypeScript source of truth, and the folder header says they must not be edited by hand. Fix the source and sync again.

**One list per fact.** For example, `VALID_FIELD_TYPES` points at the core list of field type names and is not a copy, and the operator table is read from the embedded canonical table. Do not add a second copy of a vocabulary.

**Tests.** The crate's `tests/` folder has one integration test file per rule. Run `cargo test -p orbital-compiler` with a name filter.
