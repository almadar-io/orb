# renderers/dioxus/src/components

This folder holds one Dioxus renderer for each pattern a program can use. A pattern is a named piece of UI, such as a button or a chart. Each renderer turns that pattern's props into Dioxus elements for the desktop window. The layout copies the almadar-ui components folder of the web client, so a pattern found in the web UI has a matching place here.

## Where it sits

```mermaid
flowchart TD
  crate[Dioxus renderer crate]
  comps[components]
  core[core]
  game[game]
  avl[avl]
  reg[registry.rs]
  crate --> comps
  comps --> core
  comps --> game
  comps --> avl
  comps --> reg
```

Arrows point from a thing to the things that use it. The crate declares this folder, and this folder declares `avl`, `core` and `game`. The registry in [`registry.rs`](../registry.rs.md) builds its default registry by calling the register functions that live in `core` and `game`. See the [crate index](../../../../index.md) for the whole shell. Child indexes: [`core`](core/index.md) and [`game`](game/index.md).

## What it does, in plain terms

The folder itself has almost no code. [`mod.rs`](mod.rs.md) declares three public submodules and nothing else. The work happens in the children.

`core` holds the general patterns, split into atoms, molecules, organisms and templates, plus a generated file that registers them all. `game` holds the patterns for game screens, with the same split. `avl` holds one small helper, [`schema_from_props`](avl/schema.rs.md), that reads a `schema` field out of a pattern's props and tries to build an orbital schema from it.

When a page is drawn, the registry looks up a pattern name, finds the renderer registered under that name, and calls it with the pattern's props. The renderers in these folders are the things it finds.

## Key concepts

- **Pattern renderer.** A unit struct that implements `DioxusPatternRenderer`. Its `pattern_name` says which pattern it draws and its `render` returns a Dioxus element.
- **Mirror of almadar-ui.** The folder names `core`, `game`, `atoms`, `molecules`, `organisms` and `templates` follow the web component library, so the two trees are easy to compare.
- **Registry wiring.** A `register.rs` file in `core` and one in `game` add each renderer to a `DioxusPatternRegistry`.
- **Module index.** Every `mod.rs` is a list of `pub mod` lines. A renderer file is only compiled if a `mod.rs` names it.

## How the code is organised

| Path | What it holds |
|---|---|
| [`mod.rs`](mod.rs.md) | Declares `avl`, `core` and `game`. |
| [`core/`](core/index.md) | The general renderers (about 225 files) and [`register.rs`](core/register.rs.md). |
| [`game/`](game/index.md) | Game renderers and [`register.rs`](game/register.rs.md). |
| `avl/` | [`mod.rs`](avl/mod.rs.md) and [`schema.rs`](avl/schema.rs.md), the schema helper. |

## Reading order

1. [`mod.rs`](mod.rs.md), to see the three-way split.
2. [`core/index.md`](core/index.md), for the main body of renderers and how they are registered.
3. [`game/index.md`](game/index.md), for the game set.
4. [`avl/schema.rs`](avl/schema.rs.md), for the small helper that does not fit the other two.

## For contributors

**Keep the tree shaped like the web library.** Put a new renderer where the matching web component lives, so the native and web trees stay comparable.

**Declare before you add.** A new file needs a `pub mod` line in its folder's `mod.rs`, or the compiler never sees it. Registration is a separate step in `register.rs`; see the core index for which parts of that file are generated.

**Do not edit generated files by hand.** Files with a generated header, including the `register.rs` files, come from the pattern-sync generator under `tools/almadar-pattern-sync`. Change the template and rerun the generator.
