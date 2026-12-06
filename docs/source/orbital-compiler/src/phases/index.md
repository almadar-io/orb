# src/phases

This folder is the compiler's pipeline. Each phase is one module that takes a program, changes or checks it, and passes it on. Together they turn a parsed `OrbitalSchema` into the Orbital Intermediate Representation (OIR) that every shell generates code from.

## Where it sits

It is a folder under [src](../../index.md) in [orbital-compiler](../../index.md). The loader finds and reads imported behaviors for it, the composition module computes the composition calls it runs, and the code generators in `codegen/` read its output.

```mermaid
flowchart TD
  loader[loader]
  comp[composition]
  phases[phases]
  codegen[codegen]
  loader --> phases
  comp --> phases
  phases --> codegen
```

Arrows point from a thing to the things that use it, as in the [crate index](../../index.md). Two child folders have their own indexes: [inline](inline/index.md) folds imported behaviors in, and [validation](validation/index.md) holds the rules `orb validate` reports.

## What it does, in plain terms

[mod.rs](mod.rs.md) has the real order of the phases: parse, inline, compose, enrich, validate, reflect, resolve and nominalize. A separate lazy step splits out a `uses lazy` import.

1. **Parse** reads a `.orb` or `.json` file, or hands a `.lolo` file to the lowerer registered by the loader.
2. **Inline** folds imported behaviors into the program.
3. **Compose** replaces calls such as `behavior/compose` and `behavior/wire` with their computed values.
4. **Enrich** adds derived facts and defaults.
5. **Validate** checks names, references and state machines. The deeper rules live in the validation folder.
6. **Reflect** answers `behavior/describe` effects the build can compute itself.
7. **Resolve** produces the OIR.
8. **Nominalize** gives anonymous struct and union types a name.

`mod.rs` also defines `CompilerOptions`, the `CompilerError` type, and the entry points that run the pipeline on a file or a schema.

## Key concepts

- **Phase.** One step of the pipeline, one module here. Entry points are re-exported from [mod.rs](mod.rs.md), so callers write `phases::parse_file`.
- **Resolved mark.** A stamp that says a program has been through resolve. A program with a mark from a different type contract version is refused with a message to resolve again from source. See [mod.rs](mod.rs.md).
- **OIR (`OirModule`).** The target-neutral program that [resolve.rs](resolve.rs.md) produces.
- **Lazy uses.** An import marked `uses lazy` is cut into its own schema, resolved like any other, and written as its own `.orb` file. The importer keeps only a list of `lazyPages`. See [lazy.rs](lazy.rs.md).
- **Embed graph.** The "who embeds whom" graph over the traits of one orbital, shared by the inline phase and the validator. See [program/embed_graph.rs](program/embed_graph.rs.md).
- **Nominalization.** Replacing anonymous struct and union types with named references, with fields sorted by name so that two shapes that differ only in field order become one entry. See [nominalize.rs](nominalize.rs.md).
- **Build-time reflection.** A `behavior/describe` effect on a literal trait is replaced by the emit its success route would have delivered. See [reflect.rs](reflect.rs.md).

## How the code is organised

| Path | What it holds |
|---|---|
| [mod.rs](mod.rs.md) | The phase list, `CompilerError`, `CompilerOptions`, and the resolve pipeline. |
| [parse.rs](parse.rs.md) | Reading a file into an `OrbitalSchema`, with comment stripping for lenient JSON. |
| [`inline/`](inline/index.md) | Folding imported behaviors into the program, with name hygiene. |
| [compose.rs](compose.rs.md) | A thin orchestrator over the composition module. |
| [enrich.rs](enrich.rs.md) | Defaults and cross-reference tables. |
| [validate.rs](validate.rs.md) | The light structural check run inside compile. |
| [`validation/`](validation/index.md) | The rule modules: circuit, expressions, identity, types and UI. |
| [reflect.rs](reflect.rs.md), [resolve.rs](resolve.rs.md), [nominalize.rs](nominalize.rs.md) | The last three phases. |
| [lazy.rs](lazy.rs.md) | Splitting `uses lazy` imports. |
| [sexpr_json.rs](sexpr_json.rs.md) | Converting an `SExpression` tree to JSON, shared by compose and the closed-circuit validator. |
| `program/` | Program-wide passes: [cross_file_ids.rs](program/cross_file_ids.rs.md), [embed_graph.rs](program/embed_graph.rs.md), [messages.rs](program/messages.rs.md) (merging translated text), [await_render.rs](program/await_render.rs.md) (skeletons for awaited round trips) and [public.rs](program/public.rs.md). |

## Reading order

1. [mod.rs](mod.rs.md), for the order of the phases and the options.
2. [parse.rs](parse.rs.md), the first phase and the smallest.
3. [inline/index.md](inline/index.md), for how imports are folded in.
4. [compose.rs](compose.rs.md), then [enrich.rs](enrich.rs.md).
5. [validate.rs](validate.rs.md), then [validation/index.md](validation/index.md), for checking.
6. [resolve.rs](resolve.rs.md), to see the program become OIR.
7. [nominalize.rs](nominalize.rs.md), for the optional last step.

## For contributors

**Phases validate and shape, they do not run.** As the [crate index](../../index.md) says, the compiler never adds runtime behavior. A phase may compute what the build can know, such as a reflection answer, and nothing else.

**Directories are organisational.** Modules are declared with `#[path]`, so public paths stay flat. Add a new phase as a module declared in [mod.rs](mod.rs.md) and re-export its entry point there.

**Validate rules have one door.** Do not add a Rust validate rule without an owner ruling. See the crate index and the [validation index](validation/index.md).

**Tests.** Phase tests sit beside the code, for example in [parse.rs](parse.rs.md) and [validate.rs](validate.rs.md), and the crate's `tests/` folder has integration tests. Run `cargo test -p orbital-compiler` with a name filter.
