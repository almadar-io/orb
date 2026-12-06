# src/phases/validation/expressions/effect

This folder validates effects such as `call-service`, `set`, `fetch`, `emit` and `persist`. It ports an older TypeScript validator. It checks each effect against the types in scope for its transition, and it also records type information that code generators and inspectors read.

## Where it sits

It is a child of [expressions](../index.md) in [src/phases/validation](../../index.md) of [orbital-compiler](../../../../../index.md). The validation driver calls its entry point `validate_all_effects`. Its sibling `sexpr/` checks syntax, while this folder checks meaning.

```mermaid
flowchart TD
  driver[validation driver]
  mod[mod.rs]
  rules[rule files]
  types[type records]
  driver --> mod
  mod --> rules
  mod --> types
```

Arrows point from a caller to the code it calls. [mod.rs](mod.rs.md) builds the scopes for each trait and calls the rule files, such as [set.rs](set.rs.md) and [fetch.rs](fetch.rs.md).

## What it does, in plain terms

[mod.rs](mod.rs.md) loops over the inline traits. For each trait it collects the declared emits and builds a `TraitScopes` value. For each transition it computes the binding types in scope, using the event payload that triggered the transition and the fields of the linked entity. It checks the guard, then each effect, then the effects of ticks (with the tick types and no triggering event).

The rule files each own one check. Other files do not report errors. They compute type records: the model that each record literal in an emit payload is built as, the type inferred for every node of every guard and effect, and the declared types written into the resolved program.

## Key concepts

- **TraitScopes.** The types in scope for a trait: linked entity field types, per-event payload types, tick bindings and a shared analysis of guaranteed payloads. Defined in [mod.rs](mod.rs.md).
- **Guaranteed payload.** An analysis that runs at most once per program and tells which optional payload fields are always present.
- **Expression types.** The type the validator infers for every node, keyed by the node's path. Tools that draw an expression read it. See [expr_types.rs](expr_types.rs.md).
- **Expected types.** The declared model each record literal in an emit payload is built as. See [expected_types.rs](expected_types.rs.md).
- **Keyed call.** The key and emit contract shared by every async one-shot call. See [keyed_call.rs](keyed_call.rs.md).
- **Operator argument mismatch.** `ORB_X_OPERATOR_ARG_TYPE_MISMATCH` rejects a call whose argument contradicts the operator's declared signature. See [operator_args.rs](operator_args.rs.md).
- **Option since.** `ORB_X_OPERATOR_OPTION_NEWER` refuses an operator option that is newer than the running release. See [option_since.rs](option_since.rs.md).

## How the code is organised

| Kind | Files |
|---|---|
| Root | [mod.rs](mod.rs.md): scopes, `validate_all_effects`, payload field maps. |
| Dispatch | [emit_declaration.rs](emit_declaration.rs.md) collects declared emits and sends each effect to its validator. |
| Per-effect checks | [set.rs](set.rs.md) (also owns shared types `EntityFieldMeta`, `BindingTypes`, `ExprReturnCtx`), [fetch.rs](fetch.rs.md), [os_watch.rs](os_watch.rs.md), [program_eval.rs](program_eval.rs.md), [browser_calls.rs](browser_calls.rs.md). |
| Operator rules | [operator_args.rs](operator_args.rs.md), [option_since.rs](option_since.rs.md), [cast.rs](cast.rs.md), [keyed_call.rs](keyed_call.rs.md). |
| Type records | [expr_types.rs](expr_types.rs.md), [expected_types.rs](expected_types.rs.md), [typed_args.rs](typed_args.rs.md). |
| Helpers | [utils.rs](utils.rs.md): operators allowed in effect position and readers for effect call shapes. |

## Reading order

1. [mod.rs](mod.rs.md), for the scopes and the trait loop.
2. [emit_declaration.rs](emit_declaration.rs.md), to see how an effect reaches its rule.
3. [set.rs](set.rs.md), for a typical effect check and the shared types.
4. [operator_args.rs](operator_args.rs.md), for the argument type rule.
5. [expr_types.rs](expr_types.rs.md), for the type records that tools read.

## For contributors

**Share the relation.** [cast.rs](cast.rs.md) uses the conversion relation in `type_compat` from the core base crate, so a cast is legal wherever that relation allows a coercion. Add type rules to core, not here.

**Do not duplicate lints.** For browser calls, the shape rules such as the closed key set belong to a standard library lint, and [browser_calls.rs](browser_calls.rs.md) only handles requests whose keys are declared. Check the std lint atoms before adding a rule.

**Keep type records stable.** [expr_types.rs](expr_types.rs.md) and [expected_types.rs](expected_types.rs.md) key their answers by node path, in the same path scheme, and tools depend on it.

**Tests.** The crate's `tests/` folder has an integration test file per rule. Run `cargo test -p orbital-compiler` with a name filter.
