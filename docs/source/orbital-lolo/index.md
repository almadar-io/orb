# orbital-lolo

orbital-lolo reads `.lolo`, the language people and language models write Orbital programs in, and turns it into `.orb`, the JSON form the rest of Orbital reads. It also goes the other way, printing a `.orb` program back as `.lolo`. This is layer 1 of the toolchain: text in, program out.

## Where it sits

```mermaid
flowchart TD
  base[orbital-core-base]
  eval[orbital-core-eval]
  lolo[orbital-lolo]
  compiler[orbital-compiler]
  cli[orbital-cli]
  base --> lolo
  eval --> lolo
  lolo --> cli
  compiler --> cli
```

Arrows point from a crate to the crates that use it. Lolo reads IR types and language data from orbital-core. The `orb` binary in orbital-cli calls it to parse and lower every `.lolo` file. orbital-compiler then validates and generates from the `.orb` that lolo produces, but the two crates are siblings: neither depends on the other (the compiler appears only as a test dependency here). A check both of them need lives in orbital-core.

## What it does, in plain terms

A `.lolo` file is a Lisp-flavoured notation for an Orbital program: entities, traits with their states and transitions, pages, and the expressions inside them. Lolo handles it in the classic compiler stages:

1. **Lex.** Split the text into tokens.
2. **Parse.** Build an abstract syntax tree (AST) by recursive descent, driven by keywords and punctuation rather than indentation.
3. **Check.** Resolve type aliases and look names up in the installed language: operators, patterns, behavior contracts.
4. **Lower.** Turn the AST into an `OrbitalSchema`, the in-memory form of a `.orb` file, and report author-time errors along the way.

Lowering loses no meaning. It does lose sugar, which is why **unlowering** (`.orb` back to `.lolo`) rebuilds a canonical form rather than the exact original text.

## Key concepts

- **AST.** The parsed tree of a `.lolo` program.
- **OrbitalSchema.** The lowered program, defined in orbital-core. This is what `orb lower` prints.
- **Lowering checks.** Rules lolo can enforce while lowering: payload contracts, config knobs, orbital references, emit and listen wiring, tree folds.
- **Installed language.** Operators, patterns and behavior contracts come from installed packages, not from code in this crate. Lolo reads them through orbital-core so it agrees with every other tool.
- **Source map.** A side channel from the lowered program back to file, line and column, so errors and editors point at the right place.
- **Tooling.** The formatter, completion and the generated language reference all live here, because they work on `.lolo` text.

## How the code is organised

About 44,000 lines. Folders under `src/` are organisational only: each module is declared in `lib.rs` with a `#[path]` attribute, so public paths stay flat (`orbital_lolo::lexer`, not `orbital_lolo::syntax::lexer`).

```mermaid
flowchart LR
  syntax[syntax<br/>lexer · AST]
  parser[parser]
  check[check<br/>types · registry]
  lower[lower]
  unlower[unlower]
  spans[spans<br/>source map]
  syntax --> parser --> check --> lower
  lower --> spans
  lower -.-> unlower
```

| Folder | What it holds |
|---|---|
| [`src/syntax/`](src/syntax/lexer.rs.md) | The [lexer](src/syntax/lexer.rs.md), [AST](src/syntax/ast.rs.md), keywords and errors. |
| [`src/parser/`](src/parser/mod.rs.md) | One file per construct: entities, traits, pages, orbitals, expressions, JSX, types, grants. |
| [`src/check/`](src/check/types.rs.md) | Type alias resolution, the behavior-contract registry slice, pattern metadata. |
| [`src/lower/`](src/lower/mod.rs.md) | AST to `OrbitalSchema`, one file per construct plus the lowering-time checks. The largest folder (~15k lines). |
| [`src/unlower/`](src/unlower/mod.rs.md) | `.orb` back to `.lolo` AST, printed with the formatter. |
| [`src/spans/`](src/spans/source_map.rs.md) | Source maps, embed spans and `.orb` JSON positions. |
| [`src/tooling/`](src/tooling/format.rs.md) | [Formatter](src/tooling/format.rs.md), [completion](src/tooling/complete.rs.md), [language reference](src/tooling/reference.rs.md). |
| [`src/program/`](src/program/mod.rs.md) | A program as printed text: canonical `.orb` JSON and the generated-file view `orb emit` shows. |

`build.rs` uses `syn` and `quote` at build time. `tests/` has one integration test file per lowering rule.

## Reading order

1. [`src/lib.rs`](src/lib.rs.md), for the stages and the public entry points.
2. [`src/syntax/lexer.rs`](src/syntax/lexer.rs.md) and [`src/syntax/ast.rs`](src/syntax/ast.rs.md), to learn the tokens and the tree.
3. [`src/parser/mod.rs`](src/parser/mod.rs.md), then [`src/parser/trait.rs`](src/parser/trait.rs.md), to see how a trait is parsed.
4. [`src/lower/mod.rs`](src/lower/mod.rs.md), then [`src/lower/trait.rs`](src/lower/trait.rs.md), to see the same trait become IR.
5. [`src/check/types.rs`](src/check/types.rs.md), for the type system's alias resolution.
6. [`src/unlower/mod.rs`](src/unlower/mod.rs.md), to see the way back.

## For contributors

**Lolo is author-time only.** It parses, lowers and reports errors a writer can fix. Validation of the whole program and code generation belong to orbital-compiler; runtime meaning belongs to orbital-core.

**Lowering is mechanical.** A `.lolo` line lowers to exactly what it says. Lowering never adds behavior the source does not state. If a feature seems to need an implicit step, it needs a `.lolo` construct or a std atom instead.

**Types before rules.** If the type system can make a defect impossible to write, fix it in `check/` and lowering, not as a lint rule. New lint rules are std `.lolo` lint atoms, not Rust code here.

**Keep paths flat.** New modules are declared in `lib.rs` with `#[path]`.

**Round trip.** A change to lowering usually needs a matching change in `unlower/`, so `orb` can print any program it can read.

**Tests.** Add a case to the integration test file for the rule you touched; `cargo test -p orbital-lolo` with a name filter while you iterate.
