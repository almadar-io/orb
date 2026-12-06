# renderers/dioxus/src/components/core/atoms

This folder holds the smallest renderers of the Dioxus desktop renderer: buttons, inputs, layout stacks, icons, text, badges and a family of SVG diagram pieces. Each file draws one pattern. Larger renderers build on these.

## Where it sits

```mermaid
flowchart TD
  atoms[atoms]
  mol[molecules]
  org[organisms]
  reg[register.rs]
  atoms --> mol
  atoms --> org
  atoms --> reg
```

Arrows point from a thing to the things that use it. The folder is a child of [`core`](../index.md), inside [`components`](../../index.md) of the [orbital-shell-rust](../../../../../../index.md) Dioxus renderer. Its sibling tiers are [`molecules`](../molecules/index.md) and [`organisms`](../organisms/index.md). They reuse atom helpers: for example the avatar uses `color_class` from [status_dot](status_dot.rs.md), and [hstack](hstack.rs.md) and [vstack](vstack.rs.md) call [stack](stack.rs.md). The generated [`register.rs`](../register.rs.md) registers every atom.

## What it does, in plain terms

An atom turns a few props into a small piece of HTML. The button draws a label, icons, a loading state, and acts as a button or a link. The icon draws a Lucide icon as inline SVG, using drawings embedded in the binary. The stack arranges children in a row or column. Form atoms such as input, textarea, select and radio hold what the user types in a local draft, so a late value from the program does not overwrite fresh typing.

Some atoms draw nothing of their own. [hstack](hstack.rs.md) forces a direction and hands over to the stack. [game_icon](game_icon.rs.md) rewrites its props into an `atlas-image` or `icon` spec and asks the registry to draw it.

## Key concepts

- **Unit struct renderer.** Each file defines a struct such as `BadgeRenderer` with a `NAME` constant. It implements `DioxusPatternRenderer`, which returns the pattern name and renders the element.
- **Field draft.** [field_draft.rs](field_draft.rs.md) holds `use_field_draft`, the hook that keeps typed text safe from late program values. It is private to the folder so only sibling form atoms use it.
- **SVG atoms.** The `svg_*` files draw diagram pieces. Each can be a whole SVG or a group placed inside a larger one.
- **Conditional compilation.** [video_embed](video_embed.rs.md) is compiled only for native builds, and [video_frame](video_frame.rs.md) holds the default body.
- **Generated atoms.** [dialog](dialog.rs.md), [image](image.rs.md), [sparkline](sparkline.rs.md), [filter_pill](filter_pill.rs.md) and a few more carry a generated header. Their body comes from a template table.

## How the code is organised

| Kind | Files |
|---|---|
| Layout | [box](box.rs.md), [stack](stack.rs.md), [hstack](hstack.rs.md), [vstack](vstack.rs.md), [center](center.rs.md), [aside](aside.rs.md), [spacer](spacer.rs.md), [divider](divider.rs.md) |
| Form controls | [button](button.rs.md), [input](input.rs.md), [textarea](textarea.rs.md), [select](select.rs.md), [checkbox](checkbox.rs.md), [radio](radio.rs.md), [switch](switch.rs.md), [range_slider](range_slider.rs.md), [label](label.rs.md), [field_draft](field_draft.rs.md) |
| Text and status | [typography](typography.rs.md), [badge](badge.rs.md), [avatar](avatar.rs.md), [status_dot](status_dot.rs.md), [progress_bar](progress_bar.rs.md), [spinner](spinner.rs.md), [trend_indicator](trend_indicator.rs.md), [typewriter_text](typewriter_text.rs.md) |
| Media and icons | [icon](icon.rs.md), [image](image.rs.md), [atlas_image](atlas_image.rs.md), [atlas_panel](atlas_panel.rs.md), [game_icon](game_icon.rs.md), [video_embed](video_embed.rs.md), [sparkline](sparkline.rs.md) |
| Motion and visibility | [animated_reveal](animated_reveal.rs.md), [animated_graphic](animated_graphic.rs.md), [presence](presence.rs.md), [confetti_effect](confetti_effect.rs.md), [flip_container](flip_container.rs.md), [infinite_scroll_sentinel](infinite_scroll_sentinel.rs.md) |
| SVG diagram pieces | [svg_node](svg_node.rs.md), [svg_flow](svg_flow.rs.md), [svg_connection](svg_connection.rs.md), [svg_grid](svg_grid.rs.md), [svg_mesh](svg_mesh.rs.md), [svg_ring](svg_ring.rs.md), and the rest of the `svg_*` files |
| Calendar and misc | [day_cell](day_cell.rs.md), [time_slot_cell](time_slot_cell.rs.md), [theme_toggle](theme_toggle.rs.md), [trait_frame](trait_frame.rs.md), [conditional_wrapper](conditional_wrapper.rs.md), [overlay](overlay.rs.md), [dialog](dialog.rs.md), [card](card.rs.md) |

The module list is in [`mod.rs`](mod.rs.md).

## Reading order

1. [`mod.rs`](mod.rs.md), for the module list and the one private module.
2. [`button.rs`](button.rs.md), a typical atom that also exports a class helper.
3. [`stack.rs`](stack.rs.md) and [`hstack.rs`](hstack.rs.md), to see one atom reuse another.
4. [`field_draft.rs`](field_draft.rs.md) and [`input.rs`](input.rs.md), for form state.
5. [`icon.rs`](icon.rs.md), for embedded assets.
6. [`svg_node.rs`](svg_node.rs.md), for the SVG family.

## For contributors

**Add an atom in two steps.** Create the file with a unit struct and add a `pub mod` line in [`mod.rs`](mod.rs.md). Registration in `register.rs` is generated from the files on disk.

**Mind reserved names.** The box atom is declared `pub mod r#box` because `box` is reserved in Rust.

**Do not edit generated atoms in place.** Files with a generated header are rewritten from the template table by the pattern-sync generator. Change the template.

**Share helpers on purpose.** A helper other files need, like `button_class` or `color_class`, is exported from the owning atom, not copied.
