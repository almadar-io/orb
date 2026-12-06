# renderers/compose/renderers/molecules

This folder holds the middle tier of the Compose renderers: grouped containers made from smaller pieces and styled only by design tokens. It has 133 files, one per pattern, and it is the largest tier. It covers forms, lists and tables, charts, navigation, documentation pages, lesson and survey blocks, agent feeds, game pieces and the diagram views of the Almadar visual language.

## Where it sits

```mermaid
flowchart LR
  kit[AtomKit · theme]
  atoms[atoms/]
  mols[molecules/]
  orgs[organisms/]
  reg[CorePatternRegistry]
  kit --> mols
  atoms --> mols
  mols --> orgs
  mols --> reg
```

Arrows point from a thing to the things that use it. Molecules use the shared helpers of the parent folder, [renderers/compose/renderers](../index.md), and the [atoms](../atoms/index.md). The [organisms](../organisms/index.md) build on them: `tabbed_container.kt` is a thin adapter over `TabsRenderer` from this folder. `CorePatternRegistry` lists each molecule by pattern name. The crate index is [orbital-shell-android](../../../../index.md). The iOS twin is [molecules in orbital-shell-ios](../../../../../orbital-shell-ios/renderers/swiftui/renderers/molecules/index.md).

## What it does, in plain terms

A molecule takes a pattern's props as JSON, a `Modifier` and an `onEvent` callback, and draws a whole component: a modal, a data list, a chart, a wizard. It reads its props with the safe readers from `RenderersCommon`, takes tokens from `AtomKit`, and sends user actions through `onEvent`.

Molecules call each other and the shared building blocks. `EmptyStateRenderer` and `ErrorStateRenderer` are called by other molecules when they have no rows or an error, so a list shows the same empty look everywhere. Some molecules translate their props and hand over. `FlexRenderer` translates CSS flexbox props to the stack pattern, and `IconButtonRenderer` translates its props for `ButtonRenderer`.

Some molecules reach past the screen. `QrScannerRenderer` uses the camera, `MapViewRenderer` uses the osmdroid map view, and `UploadDropZoneRenderer` opens the Android document picker.

## Key concepts

- **Molecule.** A grouped container styled by tokens only, per the tier comment in the files.
- **Delegating molecule.** A molecule that maps its props to another pattern and calls that renderer, such as `flex` and `icon_button`.
- **Shared states.** `empty_state`, `error_state` and `loading_state` give lists and charts one look for no data, failure and waiting.
- **Phone twins of web components.** Several files name a web component they mirror, for example `activity_rail.kt` and `avl_transition_detail.kt`. Where the web draws a graph, the phone version often shows text and buttons, as `avl_state_machine.kt` does.
- **Inline panels.** `drawer.kt` and `confirm_dialog.kt` draw an inline panel rather than a separate window. `popover.kt` imports Popup for its floating panel.
- **Lesson and survey blocks.** `quiz_block`, `reflection_block`, `likert_scale` and `matrix_question` draw learning and survey content.
- **AVL molecules.** The `avl_*` files draw the Almadar visual language as glyphs, state machine text and transition detail.

## How the code is organised

All files sit directly in this folder. They fall into these groups.

| Group | Examples | What they hold |
|---|---|---|
| Forms | [form_field](form_field.kt.md), [form_layout](form_layout.kt.md), [form_actions](form_actions.kt.md), [form_section_header](form_section_header.kt.md), [input_group](input_group.kt.md), [tag_input](tag_input.kt.md), [relation_select](relation_select.kt.md), [number_stepper](number_stepper.kt.md), [repeatable_form_section](repeatable_form_section.kt.md), [signature_pad](signature_pad.kt.md) | Pieces and helpers for building form screens. |
| Lists, grids and tables | [data_list](data_list.kt.md), [data_grid](data_grid.kt.md), [table_view](table_view.kt.md), [sortable_list](sortable_list.kt.md), [swipeable_row](swipeable_row.kt.md), [file_tree](file_tree.kt.md), [grid](grid.kt.md), [simple_grid](simple_grid.kt.md) | Row and card collections. |
| Charts and statistics | [chart](chart.kt.md), [line_chart](line_chart.kt.md), [chart_legend](chart_legend.kt.md), [meter](meter.kt.md), [stat_display](stat_display.kt.md), [stat_badge](stat_badge.kt.md), [gantt](gantt.kt.md), [animated_counter](animated_counter.kt.md) | Drawn charts and number displays. |
| Navigation | [navigation](navigation.kt.md), [sidebar](sidebar.kt.md), [header](header.kt.md), [tabs](tabs.kt.md), [breadcrumb](breadcrumb.kt.md), [pagination](pagination.kt.md), [menu](menu.kt.md), [top_nav_item](top_nav_item.kt.md), [command_palette](command_palette.kt.md) | Bars, menus and paging. |
| Overlays and panels | [modal](modal.kt.md), [drawer](drawer.kt.md), [side_panel](side_panel.kt.md), [popover](popover.kt.md), [tooltip](tooltip.kt.md), [lightbox](lightbox.kt.md), [confirm_dialog](confirm_dialog.kt.md), [notification](notification.kt.md), [alert](alert.kt.md) | Panels, dialogs and messages. |
| Layout and containers | [container](container.kt.md), [section](section.kt.md), [split](split.kt.md), [flex](flex.kt.md), [accordion](accordion.kt.md), [carousel](carousel.kt.md), [page_header](page_header.kt.md), [page_transition](page_transition.kt.md), [pull_to_refresh](pull_to_refresh.kt.md) | Structure and motion. |
| Documentation | [doc_sidebar](doc_sidebar.kt.md), [doc_toc](doc_toc.kt.md), [doc_search](doc_search.kt.md), [doc_breadcrumb](doc_breadcrumb.kt.md), [doc_pagination](doc_pagination.kt.md), [document_viewer](document_viewer.kt.md), [document_panel](document_panel.kt.md), [markdown_content](markdown_content.kt.md), [rich_text_editor](rich_text_editor.kt.md) | Pages of documentation and text editing. |
| Lessons and surveys | [quiz_block](quiz_block.kt.md), [bloom_quiz_block](bloom_quiz_block.kt.md), [activation_block](activation_block.kt.md), [reflection_block](reflection_block.kt.md), [connection_block](connection_block.kt.md), [likert_scale](likert_scale.kt.md), [matrix_question](matrix_question.kt.md), [branching_logic_builder](branching_logic_builder.kt.md), [content_renderer](content_renderer.kt.md) | Learning blocks and survey questions. |
| Agents and history | [agent_chat_feed](agent_chat_feed.kt.md), [agent_activity_feed](agent_activity_feed.kt.md), [agent_activity_row](agent_activity_row.kt.md), [commit_row](commit_row.kt.md), [change_list](change_list.kt.md), [version_diff](version_diff.kt.md), [code_block](code_block.kt.md) | Agent steps, version history and code. |
| AVL diagrams | [avl_glyph](avl_glyph.kt.md), [avl_state_machine](avl_state_machine.kt.md), [avl_transition_detail](avl_transition_detail.kt.md), [avl_transition_explainer](avl_transition_explainer.kt.md), [behavior_view](behavior_view.kt.md), [state_json_view](state_json_view.kt.md), [module_card](module_card.kt.md) | Views of orbitals, traits and transitions. |
| Games | [game_hud](game_hud.kt.md), [game_menu](game_menu.kt.md), [control_grid](control_grid.kt.md), [sequence_bar](sequence_bar.kt.md), [trait_slot](trait_slot.kt.md), [fx_overlay](fx_overlay.kt.md), [action_palette](action_palette.kt.md) | Game screens and effects. |
| Device features and import | [qr_scanner](qr_scanner.kt.md), [map_view](map_view.kt.md), [upload_drop_zone](upload_drop_zone.kt.md), [import_source_picker](import_source_picker.kt.md), [import_progress](import_progress.kt.md), [import_preview_tree](import_preview_tree.kt.md) | Camera, map, file picking and data import. |
| States and small parts | [empty_state](empty_state.kt.md), [error_state](error_state.kt.md), [loading_state](loading_state.kt.md), [skeleton](skeleton.kt.md), [error_boundary](error_boundary.kt.md), [icon_button](icon_button.kt.md), [progress_dots](progress_dots.kt.md), [star_rating](star_rating.kt.md) | Shared states and small controls. |

## Reading order

1. [`empty_state.kt`](empty_state.kt.md), a small molecule that other molecules call.
2. [`modal.kt`](modal.kt.md), to see a molecule with a header, body and footer and its events.
3. [`data_list.kt`](data_list.kt.md), for a list with several looks, swipe actions and an empty state.
4. [`chart.kt`](chart.kt.md), for a molecule that draws its own shapes.
5. [`flex.kt`](flex.kt.md) and [`icon_button.kt`](icon_button.kt.md), to see how a molecule hands over to another pattern.
6. [`avl_state_machine.kt`](avl_state_machine.kt.md), for the phone version of a diagram.

## For contributors

**Same rules as every renderer.** A molecule draws its props and sends events. Data, order and visibility come from the program. The kernel owns the behavior.

**Reuse before writing.** Use `EmptyStateRenderer`, `ErrorStateRenderer` and `LoadingStateRenderer` for those states, and take colours and spacing from `AtomKit`. A second copy of a mechanism is a defect.

**Adding a molecule.** Add the renderer function here, add its entry to [`CorePatternRegistry.kt`](../CorePatternRegistry.kt.md), and add the same pattern to the iOS shell. Molecules that use a platform service, such as the camera or the map, show where Android differs from iOS, so keep the pattern's props the same on both.

**Tests.** The crate's `tests/renderer_coverage.rs` checks that every per-pattern source in the renderer pack is a covered, non-placeholder renderer.
