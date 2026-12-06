# renderers/tui/src/components/core/atoms

This folder holds the smallest terminal renderers: one file per atom pattern, such as the button, badge, card, input, stack and the SVG diagram pieces. Each file draws its pattern into a rectangle of the terminal with ratatui. There are 63 renderers.

## Where it sits

```mermaid
flowchart TD
  atoms[atoms]
  reg[register.rs]
  lib[tui lib.rs]
  atoms --> reg
  reg --> lib
```

Arrows point from a thing to the things that use it. The folder is a child of [`core`](../index.md), next to [`molecules`](../molecules/index.md) and [`organisms`](../organisms/index.md), inside the terminal renderer of the [orbital-shell-rust](../../../../../../index.md) crate. [`register.rs`](../register.rs.md) imports every atom, and [`lib.rs`](../../../lib.rs.md) calls it when it builds the registry.

## What it does, in plain terms

Every file follows one shape. A unit struct such as `ButtonRenderer` has a `NAME` constant. The `PatternRenderer` impl returns that name from `pattern_name` and draws in `render`, which gets a ratatui `Frame`, an area, the pattern's props, an optional entity and a render context. The entity and context are usually unused.

A terminal cannot show everything. The [video_embed](video_embed.rs.md) atom prints a labelled box listing its props, since a terminal cannot play video.

## Key concepts

- **`PatternRenderer`.** The trait each file implements. It lives in the crate root.
- **`NAME` constant.** The pattern name the registry uses to find the renderer, for example `button` or `pattern-tile`.
- **Client helpers.** Files import `orbital_core::client::helpers`, for reading props with functions like `get_string_or`.
- **Generated.** 63 of the 64 `.rs` files are generated. The exception is `mod.rs`.
- **`pattern_tile`.** An atom present in the terminal tree, with its own file here ([pattern_tile](pattern_tile.rs.md)).
- **Raw identifier.** The box atom is declared as `r#box`, because `box` is reserved.

## How the code is organised

| Kind | Files |
|---|---|
| Layout | [box](box.rs.md), [stack](stack.rs.md), [hstack](hstack.rs.md), [vstack](vstack.rs.md), [center](center.rs.md), [aside](aside.rs.md), [spacer](spacer.rs.md), [divider](divider.rs.md) |
| Controls | [button](button.rs.md), [input](input.rs.md), [textarea](textarea.rs.md), [select](select.rs.md), [checkbox](checkbox.rs.md), [radio](radio.rs.md), [switch](switch.rs.md), [range_slider](range_slider.rs.md), [label](label.rs.md) |
| Text and status | [typography](typography.rs.md), [badge](badge.rs.md), [avatar](avatar.rs.md), [status_dot](status_dot.rs.md), [progress_bar](progress_bar.rs.md), [spinner](spinner.rs.md), [trend_indicator](trend_indicator.rs.md) |
| Media and icons | [icon](icon.rs.md), [image](image.rs.md), [atlas_image](atlas_image.rs.md), [video_embed](video_embed.rs.md), [sparkline](sparkline.rs.md) |
| Motion | [animated_reveal](animated_reveal.rs.md), [presence](presence.rs.md), [typewriter_text](typewriter_text.rs.md), [confetti_effect](confetti_effect.rs.md) |
| SVG pieces | [svg_node](svg_node.rs.md), [svg_flow](svg_flow.rs.md), [svg_connection](svg_connection.rs.md), [svg_ring](svg_ring.rs.md), and the other `svg_*` files |
| Other | [card](card.rs.md), [dialog](dialog.rs.md), [overlay](overlay.rs.md), [pattern_tile](pattern_tile.rs.md), [theme_toggle](theme_toggle.rs.md), [trait_frame](trait_frame.rs.md) |

The module list is in [`mod.rs`](mod.rs.md).

## Reading order

1. [`mod.rs`](mod.rs.md), for the list.
2. [`button.rs`](button.rs.md), the plain shape every atom has.
3. [`typography.rs`](typography.rs.md), the text atom.
4. [`icon.rs`](icon.rs.md), which maps icon names to glyphs.
5. [`video_embed.rs`](video_embed.rs.md), for a stand-in where the terminal cannot show the real thing.

## For contributors

**Do not edit these files by hand.** Each header says `generate-rust-renderers.ts` with the `tui` backend wrote it. Change the generator or the pattern source and run it again.

**New atoms.** The generator also writes the `pub mod` lines in [`mod.rs`](mod.rs.md) and the registration in [`register.rs`](../register.rs.md). A missing line leaves a renderer file uncompiled.

**Compare with the Dioxus tree.** The [Dioxus atoms](../../../../../dioxus/src/components/core/atoms/index.md) draw the same patterns for the desktop window. Keep pattern names identical.
