# renderers/tui/src/components/core/molecules

This folder holds the mid-size terminal renderers, about 130 of them: alerts, charts, data grids, menus, modals, wizards and more. Each file draws one pattern into a terminal rectangle with ratatui. Most are generated and fairly small, and a few are hand-written.

## Where it sits

```mermaid
flowchart TD
  mol[molecules]
  reg[register.rs]
  lib[tui lib.rs]
  mol --> reg
  reg --> lib
```

Arrows point from a thing to the things that use it. The folder is a child of [`core`](../index.md), next to [`atoms`](../atoms/index.md) and [`organisms`](../organisms/index.md), inside the terminal renderer of the [orbital-shell-rust](../../../../../../index.md) crate. [`register.rs`](../register.rs.md) registers each molecule, and [`lib.rs`](../../../lib.rs.md) calls that. The `TuiApp` in `lib.rs` also reads the [code_block](code_block.rs.md) renderer's `key_event` function to turn key presses into events.

## What it does, in plain terms

A molecule file follows the same shape as an atom: a unit struct, a `NAME` constant and a `PatternRenderer` impl. What differs is how much it draws. The [chart](chart.rs.md) draws a text bar chart. The [alert](alert.rs.md) draws a colored bordered box with a title and message. The [data_grid](data_grid.rs.md) shows a header row of column names and a count of rows, not the rows themselves. The [avl_transition_detail](avl_transition_detail.rs.md) lists its prop values in a labelled box, not a rich transition view.

Two files are written by hand. [code_block](code_block.rs.md) has a viewer mode and an editor mode that paints a buffer and turns raw key and pointer input into events. [annotated_media](annotated_media.rs.md) lists media and numbered pins, since a terminal cannot click on media.

## Key concepts

- **Generated renderer.** The header names `generate-rust-renderers.ts`. Edit the generator, not the file.
- **Hand-written renderer.** [code_block](code_block.rs.md) and [annotated_media](annotated_media.rs.md). They are longer and carry real behaviour.
- **Editor surface.** In [code_block](code_block.rs.md), when the `cursor` prop is an object, the file paints the program-owned editor. The program owns the text and cursor; the file only paints and reports.
- **Terminal-only patterns.** [avl_transition_detail](avl_transition_detail.rs.md) and [graph_view](graph_view.rs.md) exist in this tree.
- **Props listing.** A renderer with no terminal form shows a box with its prop values.

## How the code is organised

| Kind | Examples |
|---|---|
| Layout | [container](container.rs.md), [flex](flex.rs.md), [grid](grid.rs.md), [split](split.rs.md), [section](section.rs.md), [page_header](page_header.rs.md), [header](header.rs.md), [sidebar](sidebar.rs.md) |
| Overlays | [modal](modal.rs.md), [drawer](drawer.rs.md), [side_panel](side_panel.rs.md), [popover](popover.rs.md), [tooltip](tooltip.rs.md), [lightbox](lightbox.rs.md), [command_palette](command_palette.rs.md) |
| Navigation | [navigation](navigation.rs.md), [tabs](tabs.rs.md), [menu](menu.rs.md), [breadcrumb](breadcrumb.rs.md), [pagination](pagination.rs.md), [wizard_navigation](wizard_navigation.rs.md) |
| Forms | [form_field](form_field.rs.md), [form_actions](form_actions.rs.md), [input_group](input_group.rs.md), [search_input](search_input.rs.md), [tag_input](tag_input.rs.md), [rich_text_editor](rich_text_editor.rs.md) |
| Data display | [data_grid](data_grid.rs.md), [data_list](data_list.rs.md), [table_view](table_view.rs.md), [chart](chart.rs.md), [line_chart](line_chart.rs.md), [gantt](gantt.rs.md), [calendar_grid](calendar_grid.rs.md), [stat_display](stat_display.rs.md), [graph_view](graph_view.rs.md) |
| Feedback | [alert](alert.rs.md), [empty_state](empty_state.rs.md), [error_state](error_state.rs.md), [loading_state](loading_state.rs.md), [skeleton](skeleton.rs.md), [notification](notification.rs.md) |
| Documents and code | [code_block](code_block.rs.md), [markdown_content](markdown_content.rs.md), [document_viewer](document_viewer.rs.md), [version_diff](version_diff.rs.md), [file_tree](file_tree.rs.md), [annotated_media](annotated_media.rs.md) |
| Orbital views | [avl_state_machine](avl_state_machine.rs.md), [avl_transition_detail](avl_transition_detail.rs.md), [avl_transition_explainer](avl_transition_explainer.rs.md), [behavior_view](behavior_view.rs.md), [module_card](module_card.rs.md) |
| Agent views | [agent_activity_feed](agent_activity_feed.rs.md), [agent_chat_feed](agent_chat_feed.rs.md), [reply_tree](reply_tree.rs.md) |

The full list is in [`mod.rs`](mod.rs.md).

## Reading order

1. [`mod.rs`](mod.rs.md), for the list.
2. [`alert.rs`](alert.rs.md), for a small generated renderer that draws something real.
3. [`chart.rs`](chart.rs.md), for a text chart.
4. [`data_grid.rs`](data_grid.rs.md), for a renderer that shows less than the web version.
5. [`code_block.rs`](code_block.rs.md), for the hand-written editor surface.
6. [`annotated_media.rs`](annotated_media.rs.md), for a hand-written list view.

## For contributors

**Generated files stay generated.** All but two renderers carry the generator header. Change the generator or the pattern source and rerun it.

**Hand-written files need care.** [code_block](code_block.rs.md) and [annotated_media](annotated_media.rs.md) have no generator, so the generator must not overwrite them. Edit them directly.

**Hosts paint, programs decide.** The code block header says the program owns the text, cursor and the meaning of every key. Do not add logic that decides behaviour here.

**Parity.** The [Dioxus molecules](../../../../../dioxus/src/components/core/molecules/index.md) draw the same patterns for the desktop. A pattern renamed in one tree should be renamed in the other.
