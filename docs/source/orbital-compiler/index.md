# orbital-compiler

orbital-compiler takes a program in `.orb` form, checks that it is sound, and hands it to a shell that writes a runnable project: a web app, a native app, a server. This is layer 2 of the toolchain. Where [orbital-lolo](../orbital-lolo/index.md) turns text into a program, the compiler turns a program into code.

## Where it sits

```mermaid
flowchart TD
  base[orbital-core-base]
  eval[orbital-core-eval]
  compiler[orbital-compiler]
  cli[orbital-cli]
  tests[orbital-integration-tests]
  base --> compiler
  eval --> compiler
  compiler --> cli
  compiler --> tests
```

Arrows point from a crate to the crates that use it. The compiler reads IR types, the evaluator and language data from orbital-core. The `orb` binary validates, composes and generates through it. Two things it deliberately does not depend on: orbital-lolo (a sibling, so shared checks live in core) and the shells. Shells never depend on the compiler either; `orb` runs them as separate programs and the compiler talks to them through core's shell interface.

## What it does, in plain terms

A program arrives as an `OrbitalSchema`, often built from many files and imported behaviors. The compiler runs it through a fixed pipeline of phases:

1. **Parse.** Read the schema file.
2. **Inline.** Fold imported behaviors (`uses`) into the program, qualifying names so nothing collides.
3. **Compose.** Compute composition calls such as `behavior/compose` and `behavior/wire`, which join orbitals and wire their events.
4. **Enrich.** Add derived facts and defaults.
5. **Validate.** Check the program: names, references, types, state machines, the closed event circuit, UI.
6. **Reflect.** Answer reflection the build can compute itself.
7. **Resolve.** Produce the Orbital Intermediate Representation (OIR), the form every shell reads.
8. **Nominalize** (optional). Give anonymous types names.

Then a shell takes the OIR and writes the project. The compiler only generates code; it never decides how a program behaves at runtime.

## Key concepts

- **Phase.** One step of the pipeline above, one module under `src/phases/`.
- **Inlining.** Folding an imported behavior into its importer, with name hygiene for events and traits.
- **Composition.** Joining several orbitals into one app: event wiring, layout strategy, page generation. A port of the older TypeScript builders that must give byte-identical output.
- **Validation.** The rules `orb validate` reports. "Done" for any program is 0 errors and 0 warnings.
- **OIR (`OirModule`).** The resolved, target-neutral program a shell generates from.
- **Lazy uses.** A behavior imported with `uses lazy` is cut out into its own schema and loaded later instead of being folded in.
- **Type inference.** The one place that answers "what type does this expression have" over OIR expressions.

## How the code is organised

About 90,000 lines, two-thirds of it in inlining and validation. Folders under `src/` are organisational only; modules are declared with `#[path]` so public paths stay flat.

```mermaid
flowchart LR
  loader[loader<br/>uses imports]
  phases[phases<br/>parse → resolve]
  comp[composition]
  infer[inference]
  codegen[codegen<br/>shells]
  loader --> phases
  comp --> phases
  infer --> phases
  phases --> codegen
```

| Folder | What it holds |
|---|---|
| [`src/phases/`](src/phases/mod.rs.md) | The pipeline: [parse](src/phases/parse.rs.md), `inline/`, [compose](src/phases/compose.rs.md), [enrich](src/phases/enrich.rs.md), [validate](src/phases/validate.rs.md), [reflect](src/phases/reflect.rs.md), [resolve](src/phases/resolve.rs.md), [nominalize](src/phases/nominalize.rs.md), [lazy](src/phases/lazy.rs.md). |
| [`src/phases/inline/`](src/phases/inline/mod.rs.md) | Inlining: one file per construct plus name hygiene. The largest folder (~35k lines). |
| [`src/phases/validation/`](src/phases/validation/mod.rs.md) | Validation rules grouped by topic: circuit, expressions, effects, types, identity, UI (~29k lines). |
| `src/phases/program/` | Program-wide passes: cross-file ids, the embed graph, messages. |
| [`src/composition/`](src/composition/mod.rs.md) | [compose_behaviors](src/composition/compose_behaviors.rs.md), [compose_app](src/composition/compose_app.rs.md), [event wiring](src/composition/event_wiring.rs.md), [layout strategy](src/composition/layout_strategy.rs.md). |
| [`src/loader/`](src/loader/mod.rs.md) | Finds, reads and caches imported behaviors; guards against cycles and path escapes. |
| [`src/inference/`](src/inference/type_infer.rs.md) | Expression type inference. |
| [`src/codegen/`](src/codegen/generate.rs.md) | [generate](src/codegen/generate.rs.md) (schema → OIR → shell → files), [shell](src/codegen/shell.rs.md), [mixed](src/codegen/mixed.rs.md) front and back end. |
| `src/testing/` | Test generators for generated apps. |
| [`src/bin/compose_only.rs`](src/bin/compose_only.rs.md) | A small binary that runs composition on a fixture, for parity checks. |

## Folder guides

The larger folders have their own index with the same layout as this page:

- [`src/phases/`](src/phases/index.md)
- [`src/phases/inline/`](src/phases/inline/index.md)
- [`src/phases/validation/`](src/phases/validation/index.md)
- [`src/phases/validation/expressions/`](src/phases/validation/expressions/index.md)
- [`src/phases/validation/expressions/effect/`](src/phases/validation/expressions/effect/index.md)
## Reading order

1. [`src/lib.rs`](src/lib.rs.md), for the pipeline in one picture.
2. [`src/phases/mod.rs`](src/phases/mod.rs.md), for the real order of the phases.
3. [`src/loader/mod.rs`](src/loader/mod.rs.md) and [`src/phases/inline/mod.rs`](src/phases/inline/mod.rs.md), to see imports folded in.
4. [`src/composition/compose_behaviors.rs`](src/composition/compose_behaviors.rs.md), to see orbitals joined into an app.
5. [`src/phases/validation/mod.rs`](src/phases/validation/mod.rs.md), then one rule folder, to see how a check is written.
6. [`src/phases/resolve.rs`](src/phases/resolve.rs.md), to see the program become OIR.
7. [`src/codegen/generate.rs`](src/codegen/generate.rs.md), to see OIR handed to a shell.

## For contributors

**Validate and generate, nothing else.** The compiler never adds runtime behavior. If generated code would need to decide something the program did not state, the program or the kernel is missing a piece.

**One door for validate rules.** If the `.lolo` type system can make a defect impossible to write, fix it there. Otherwise check the existing codes (`orb reference codes/<topic>`) and the std lint atoms first, and extend the rule that owns the fact. New rules are std `.lolo` lint atoms. No new Rust validate rule without an owner ruling.

**Siblings stay siblings.** Never import orbital-lolo here or the compiler from lolo. A check both need moves to orbital-core.

**Composition parity.** The composition module must keep byte-identical output with its fixtures; `compose_only` exists to check that.

**Tests.** `tests/` has one integration test file per rule. Run `cargo test -p orbital-compiler` with a name filter while you iterate.
