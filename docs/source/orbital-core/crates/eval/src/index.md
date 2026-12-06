# crates/eval/src

This is the whole source of `core-eval`, which its own root file calls the one evaluator and the one lowering. It computes the value of an S-expression, fires a transition from an event, lowers an expression into the IR and proves properties of guards. It never talks to the outside world. The effects it returns are run by the layer above.

## Where it sits

`core-eval` sits between [`core-base`](../../base/src/index.md), which gives it the types, and `core-runtime`, which runs its results. Like the other layers, its folders are organisational only: each module is declared at the crate root with `#[path]`, so public paths stay flat. Back to the [orbital-core overview](../../../index.md).

```mermaid
flowchart TD
  base[core-base]
  evaluator[evaluator]
  lower[lower]
  sm[state_machine]
  proof[proof]
  runtime[core-runtime]
  base --> evaluator
  evaluator --> sm
  evaluator --> proof
  base --> lower
  sm --> runtime
```

Arrows point from a thing to the things that use it. `lower/` reads only the installed operator table, so the compiler's resolver and the shells share it.

## What it does, in plain terms

An event arrives for a trait. [`StateMachineCore`](state_machine/core.rs.md) finds a transition from the current state, asks the [`evaluator/`](evaluator/index.md) whether its guard holds and returns the effects without executing them. [`StateMachineManager`](state_machine/manager.rs.md) keeps many trait instances and their states.

The evaluator reads each S-expression as a call: the first item names an operator and the rest are operands. Variables such as `@entity` and `@payload` come from a binding context.

[`lower.rs`](lower.rs.md) turns an S-expression into an `OirExpr`, with one file per family of effects. The `proof/` folder is a small symbolic reasoner. The verify planner uses it to find a payload that makes a guard true, and `orb validate` uses it to prove spec invariants.

## Key concepts

- **Evaluator.** Runs an S-expression against a binding context, with an optional LRU cache.
- **Binding context.** Where `@entity`, `@payload`, `@state`, `@config` and `@user` are found.
- **Transition result.** The outcome of processing one event: the effects to run, with guards evaluated and nothing executed.
- **Lowering.** Stateless conversion of an S-expression to `OirExpr`, shared by the compiler and the shells.
- **Obligation.** A proof task derived from a spec proposition, such as a row invariant owed at every write.
- **Witness.** A payload built so that a guard comes out true or false.
- **Canonical JSON.** The one writer every schema serialisation goes through, so output is byte-identical between runs.
- **Visit key.** The identity of one cascade delivery, used to tell a cycle from progress.

## How the code is organised

| Folder or file | What it holds |
|---|---|
| [`evaluator/`](evaluator/index.md) | The evaluator, binding contexts, tracing and the operator families. |
| [`state_machine/`](state_machine.rs.md) | [`core.rs`](state_machine/core.rs.md), [`manager.rs`](state_machine/manager.rs.md) and [`types.rs`](state_machine/types.rs.md). |
| [`lower.rs`](lower.rs.md) and `lower/` | Lowering, split into [`data_effects.rs`](lower/data_effects.rs.md), [`io_effects.rs`](lower/io_effects.rs.md), [`ui_effects.rs`](lower/ui_effects.rs.md) and [`options.rs`](lower/options.rs.md). |
| `proof/` | [`formula.rs`](proof/formula.rs.md), [`decide.rs`](proof/decide.rs.md), [`confirm.rs`](proof/confirm.rs.md), [`witness.rs`](proof/witness.rs.md), [`rat.rs`](proof/rat.rs.md) and [`obligations/`](proof/obligations.rs.md). |
| `language/` | [`language_loader.rs`](language/language_loader.rs.md) certifies loaded operator data against the real operator set. [`literal_type.rs`](language/literal_type.rs.md) gives a literal's shallow kind. |
| [`util.rs`](util.rs.md) and `util/` | [`canonical_json.rs`](util/canonical_json.rs.md), [`shared_log.rs`](util/shared_log.rs.md), [`visit_key.rs`](util/visit_key.rs.md). |
| [`lib.rs`](lib.rs.md) | The crate root. |

## Reading order

1. [`lib.rs`](lib.rs.md), for the layout and the `no_std` setup.
2. [`evaluator/index.md`](evaluator/index.md), then [`evaluator.rs`](evaluator.rs.md), for how a guard is computed.
3. [`state_machine/core.rs`](state_machine/core.rs.md), for how one event picks one transition.
4. [`state_machine/manager.rs`](state_machine/manager.rs.md), for many instances.
5. [`lower.rs`](lower.rs.md), for the S-expression to IR step.
6. [`proof/mod.rs`](proof/mod.rs.md), for the prover.

## For contributors

**One evaluator, one lowering.** Do not copy either into a shell or a host. A host never evaluates expressions. It asks the kernel.

**Guards follow strict semantics.** The prover in [`proof/formula.rs`](proof/formula.rs.md) must follow the evaluator's strict semantics exactly: a condition is true, false or an error. [`proof/rat.rs`](proof/rat.rs.md) uses checked arithmetic, so an overflow means the obligation is reported as unproved. [`proof/decide.rs`](proof/decide.rs.md) caps its search with `MAX_BRANCHES` and `MAX_CONSTRAINTS`.

**Share across layers here.** The helpers in `util/` and `language/` live here because `orbital-lolo`, `orbital-compiler` and `orbital-cli` all depend on core. [`literal_type.rs`](language/literal_type.rs.md) is called by both the L1 payload check and the L2 emit payload backstop so they cannot drift. [`util/visit_key.rs`](util/visit_key.rs.md) is the twin of `dispatchVisitKey` in the TypeScript core.

**Keep `no_std` building.** Use `std::` paths as usual. The `core-std` shim maps them when the `std` feature is off.

**Tests.** Run `cargo test -p orbital-core-eval` from `orbital-rust/`, filtered by name. Test modules sit beside the code, for example [`lower/tests.rs`](lower/tests.rs.md) and [`proof/tests.rs`](proof/tests.rs.md).
