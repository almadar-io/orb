# renderers/dioxus/src/components/core/molecules

This folder holds the mid-size renderers of the Dioxus desktop renderer, about 130 of them. A molecule is built from atoms and other patterns: an alert, a data grid, a chart, a modal, a wizard. Each file draws one pattern and most mirror a web molecule of the same name.

## Where it sits

```mermaid
flowchart TD
  atoms[atoms]
  mol[molecules]
  org[organisms]
  reg[register.rs]
  atoms --> mol
  mol --> org
  mol --> reg
```

Arrows point from a thing to the things that use it. The folder is a child of [`core`](../index.md), inside [`components`](../../index.md) of the [orbital-shell-rust](../../../../../../index.md) Dioxus renderer. It builds on [`atoms`](../atoms/index.md), and the larger [`organisms`](../organisms/index.md) borrow from it. For example the chat bar uses helpers from the agent feed files. [`register.rs`](../register.rs.md) registers every molecule.

## What it does, in plain terms

Most molecules read props, compute classes, and draw elements or build child pattern specs that the registry draws. A few use the `dioxus_primitives` crate for behaviour, such as [tabs](tabs.rs.md) and [menu](menu.rs.md). Some ports are partial on purpose. The [sortable_list](sortable_list.rs.md) draws rows and handles but has no drag logic, [swipeable_row](swipeable_row.rs.md) has no touch handling, and [qr_scanner](qr_scanner.rs.md) never opens a camera.

## Key concepts

- **Molecule renderer.** A unit struct with a `NAME` constant that implements `DioxusPatternRenderer`. Many keep their body in a component function with a props struct holding the props, an owned view and the registry.
- **Spec composition.** A molecule such as [alert](alert.rs.md) or [confirm_dialog](confirm_dialog.rs.md) builds child specs (icon, typography, button) and renders them through the registry.
- **Shared helpers.** [agent_activity_row](agent_activity_row.rs.md) holds helpers the agent feed files import, and [tooltip](tooltip.rs.md) exports `TooltipFrame` for others.
- **Rest state.** [animated_counter](animated_counter.rs.md) shows the settled value without the web count-up animation.
- **Guest view.** [guest_view](guest_view.rs.md) shows the paint of another program inside the page of an opener.
- **Generated molecules.** About seventeen files, such as [chart_legend](chart_legend.rs.md) and [avl_glyph](avl_glyph.rs.md), carry a generated header.

## How the code is organised

| Kind | Examples |
|---|---|
| Layout and containers | [container](container.rs.md), [flex](flex.rs.md), [grid](grid.rs.md), [split](split.rs.md), [section](section.rs.md), [page_header](page_header.rs.md), [header](header.rs.md), [sidebar](sidebar.rs.md) |
| Overlays | [modal](modal.rs.md), [drawer](drawer.rs.md), [side_panel](side_panel.rs.md), [popover](popover.rs.md), [tooltip](tooltip.rs.md), [lightbox](lightbox.rs.md), [command_palette](command_palette.rs.md) |
| Navigation | [navigation](navigation.rs.md), [tabs](tabs.rs.md), [breadcrumb](breadcrumb.rs.md), [pagination](pagination.rs.md), [top_nav_item](top_nav_item.rs.md), [doc_sidebar](doc_sidebar.rs.md), [wizard_navigation](wizard_navigation.rs.md) |
| Forms | [form_field](form_field.rs.md), [form_actions](form_actions.rs.md), [input_group](input_group.rs.md), [search_input](search_input.rs.md), [tag_input](tag_input.rs.md), [relation_select](relation_select.rs.md), [signature_pad](signature_pad.rs.md), [rich_text_editor](rich_text_editor.rs.md) |
| Surveys and learning | [likert_scale](likert_scale.rs.md), [matrix_question](matrix_question.rs.md), [quiz_block](quiz_block.rs.md), [reflection_block](reflection_block.rs.md), [activation_block](activation_block.rs.md) |
| Data display | [data_grid](data_grid.rs.md), [data_list](data_list.rs.md), [table_view](table_view.rs.md), [chart](chart.rs.md), [line_chart](line_chart.rs.md), [gantt](gantt.rs.md), [calendar_grid](calendar_grid.rs.md), [stat_display](stat_display.rs.md), [map_view](map_view.rs.md) |
| Feedback | [alert](alert.rs.md), [empty_state](empty_state.rs.md), [error_state](error_state.rs.md), [loading_state](loading_state.rs.md), [skeleton](skeleton.rs.md), [notification](notification.rs.md) |
| Documents and code | [markdown_content](markdown_content.rs.md), [code_block](code_block.rs.md), [document_viewer](document_viewer.rs.md), [version_diff](version_diff.rs.md), [file_tree](file_tree.rs.md) |
| Orbital views | [avl_state_machine](avl_state_machine.rs.md), [avl_transition_explainer](avl_transition_explainer.rs.md), [behavior_view](behavior_view.rs.md), [module_card](module_card.rs.md), [orbital_visualization](orbital_visualization.rs.md) |
| Agent views | [agent_activity_feed](agent_activity_feed.rs.md), [agent_chat_feed](agent_chat_feed.rs.md), [reply_tree](reply_tree.rs.md) |
| Decoration | [edge_decoration](edge_decoration.rs.md), [geometric_pattern](geometric_pattern.rs.md), [fx_overlay](fx_overlay.rs.md), [feature_grid](feature_grid.rs.md) |

The full module list is in [`mod.rs`](mod.rs.md).

## Reading order

1. [`mod.rs`](mod.rs.md), for the module list.
2. [`alert.rs`](alert.rs.md), a molecule that composes other patterns.
3. [`menu.rs`](menu.rs.md) and [`tabs.rs`](tabs.rs.md), which use `dioxus_primitives`.
4. [`data_grid.rs`](data_grid.rs.md) and [`table_view.rs`](table_view.rs.md), for data rows.
5. [`chart.rs`](chart.rs.md), for SVG drawing.
6. [`wizard_container.rs`](wizard_container.rs.md), for a stateful multi step frame.

## For contributors

**Add a molecule in two steps.** Create the file and add a `pub mod` line to [`mod.rs`](mod.rs.md). Registration is generated.

**Name clashes need an alias.** The molecule `animated_counter` shares a name with an atom, so `register.rs` imports it under a different type name and registers it with `register_unique`.

**Do not edit generated files by hand.** A file with a generated header is rewritten from the pattern-sync template table.

**State limits are declared.** If a port lacks a web feature, such as drag or camera access, the lesson and the file say so. Keep that honest when you extend it.
