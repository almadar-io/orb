# crates/base/src/lang

This folder reads the language itself. The operator table, the UI patterns, the services, the themes, the translations and the behavior packages are not compiled into the binary. They are installed packages, and the files here find them, read them and answer questions about them for the validator, the kernel and the shells.

## Where it sits

`lang/` is a folder of [`core-base`](../index.md). It uses `util/` for loading and caching and `program/` for the schema types. `contract/`, `host/` and the layers above it ask `lang/` what the language contains. The compiler and the shells share these readers, so they cannot disagree about the vocabulary.

```mermaid
flowchart TD
  data[language_data]
  language[language]
  theme[theme]
  i18n[i18n]
  packages[behavior_packages]
  index[behavior_index]
  data --> language
  data --> theme
  data --> i18n
  packages --> index
```

Arrows point from a thing to the things that use it. [`language_data.rs`](language_data.rs.md) is the loader the readers build on. See the [orbital-core overview](../../../../index.md).

## What it does, in plain terms

1. [`language_data.rs`](language_data.rs.md) finds the installed packages and reads the raw JSON: the pattern vocabulary from the core package and the operator table from the std package. On a bare-metal host there is no filesystem, so it adapts.
2. [`language/`](language/mod.rs.md) turns that data into typed tables: operators, services, patterns and their props, and the record shapes of program values.
3. [`theme/`](theme/mod.rs.md) decides which theme a program uses and writes it out as CSS variables and stylesheets.
4. [`i18n/`](i18n/mod.rs.md) maps native-language words to canonical English and back, so a program written in Arabic or Slovenian compiles.
5. [`behavior_packages/`](behavior_packages/mod.rs.md) discovers installed behavior packages, and [`behavior_index.rs`](behavior_index.rs.md) works out what each one ships.

Single files cover the endpoint protocol table, route matching, native renderer packs and native bundles.

## Key concepts

- **Language data.** The pattern vocabulary and operator table read from installed packages at run time.
- **Registry.** The typed accessors over that data: `operators_json`, `patterns_json` and `services_json`.
- **Binding context and sigil.** A place where a binding may appear, and the at-prefixed roots it allows.
- **Theme resolution.** The orbital's theme first, then the app's, then the default `minimalist-light`.
- **Skin axis.** A group of related tokens such as density, motion or elevation, written as CSS variables.
- **Language pack.** An installed package with an `orbVocabulary` block holding one translation.
- **Behavior package.** An installed package whose `package.json` has an `orb` block naming a prefix and a source tree.
- **Protocol row.** One entry in the endpoint protocol table: its address record, grant and serving side.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`language_data.rs`](language_data.rs.md) | The loader for installed language data. |
| [`language/`](language/mod.rs.md) | [`registry.rs`](language/registry.rs.md) with [`patterns.rs`](language/registry/patterns.rs.md), [`services.rs`](language/registry/services.rs.md) and [`binding_contexts.rs`](language/registry/binding_contexts.rs.md), plus [`pattern_props.rs`](language/pattern_props.rs.md), [`pattern_registry.rs`](language/pattern_registry.rs.md), [`program_types.rs`](language/program_types.rs.md), [`canonical_operators.rs`](language/canonical_operators.rs.md) and [`field_stamp.rs`](language/field_stamp.rs.md). |
| [`theme/`](theme/mod.rs.md) | Theme resolution, [`css.rs`](theme/css.rs.md), [`css_axes.rs`](theme/css_axes.rs.md) and the [`stylesheet/`](theme/stylesheet/mod.rs.md) writer. |
| [`i18n/`](i18n/mod.rs.md) | [`tables.rs`](i18n/tables.rs.md), [`lang.rs`](i18n/lang.rs.md), [`localize.rs`](i18n/localize.rs.md), [`translate.rs`](i18n/translate.rs.md), [`packs.rs`](i18n/packs.rs.md), [`coverage.rs`](i18n/coverage.rs.md) and [`ui.rs`](i18n/ui.rs.md). |
| [`behavior_packages/`](behavior_packages/mod.rs.md) | Discovery of installed behavior packages. |
| [`behavior_index.rs`](behavior_index.rs.md) | The structural half of a package index, derived from the tree. |
| [`protocols.rs`](protocols.rs.md), [`route.rs`](route.rs.md) | The endpoint protocol table and route matching. |
| [`renderer_packs.rs`](renderer_packs.rs.md), [`native_bundle.rs`](native_bundle.rs.md) | Native renderer packs and the bundle manifest a shell checks. |

## Reading order

1. [`language_data.rs`](language_data.rs.md), to see where the data comes from.
2. [`language/registry.rs`](language/registry.rs.md), then [`registry/patterns.rs`](language/registry/patterns.rs.md), for typed access.
3. [`language/pattern_props.rs`](language/pattern_props.rs.md), for what the validator knows about a pattern.
4. [`theme/mod.rs`](theme/mod.rs.md), then [`theme/css.rs`](theme/css.rs.md), for how a theme becomes CSS.
5. [`i18n/mod.rs`](i18n/mod.rs.md), then [`i18n/translate.rs`](i18n/translate.rs.md), for translation.
6. [`behavior_packages/mod.rs`](behavior_packages/mod.rs.md) and [`behavior_index.rs`](behavior_index.rs.md), for packages.

## For contributors

**Nothing is baked.** Do not embed operator, pattern or vocabulary data in the binary. Read it from the installed package through `language_data`. The English table in [`i18n/tables.rs`](i18n/tables.rs.md) is a JSON file synced from the core TypeScript package, so change it there, then sync.

**Mirror the TypeScript side.** [`theme/css.rs`](theme/css.rs.md) mirrors `themeTokensToCssVars`, and the UI catalogs in [`i18n/ui.rs`](i18n/ui.rs.md) are the source of the web renderer's locale files. Keep both sides identical.

**Add a language.** A language is an installed pack, not a code change. [`i18n/coverage.rs`](i18n/coverage.rs.md) gates every non-English pack: it must carry exactly the English key set, with no missing, orphan or empty values.

**Gate file access.** Readers that touch disk, such as behavior packages and renderer packs, are behind the `std` feature so bare-metal builds still work.

**Tests.** Run `cargo test -p orbital-core-base` from `orbital-rust/`, filtered by name. Test files such as [`registry/tests.rs`](language/registry/tests.rs.md) pin what the tables must contain.
