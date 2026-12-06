# renderers/swiftui/renderers/molecules

This folder holds the middle tier of the SwiftUI renderers: grouped containers made from smaller pieces and styled only by design tokens. It has 133 files, one per pattern, and it is the largest tier. It covers forms, lists and tables, charts, navigation, documentation pages, lesson and survey blocks, agent feeds, game pieces and the diagram views of the Almadar visual language.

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

Arrows point from a thing to the things that use it. Molecules use the shared helpers of the parent folder, [renderers/swiftui/renderers](../index.md), and the [atoms](../atoms/index.md). The [organisms](../organisms/index.md) build on them: `tabbed_container.swift` translates its props for the tabs molecule and delegates to it. `CorePatternRegistry` lists each molecule by pattern name. The crate index is [orbital-shell-ios](../../../../index.md). The Android twin is [molecules in orbital-shell-android](../../../../../orbital-shell-android/renderers/compose/renderers/molecules/index.md).

## What it does, in plain terms

A molecule draws a whole component: a modal, a data list, a chart, a wizard. Most are a `View` struct named `<Pattern>MoleculeView`, holding the props as an `AnyCodable` value, an `onEvent` closure and usually the theme from the environment. A few are a single free function, such as `FlexRenderer` and `ActivityRailRenderer`. Molecules read their props with the typed readers from `RenderersCommon`, take tokens from `AtomKit`, and send user actions through `onEvent`.

Molecules call each other and the shared building blocks. `EmptyStateMoleculeView` is used by the data grid, data list and chart when they have no data, so lists share one empty look. Some molecules translate their props and hand over. `FlexRenderer` translates web flexbox props to the stack renderer, and `IconButtonMoleculeView` delegates to the shared `ButtonRenderer`.

Some molecules use Apple frameworks. `QrScannerMoleculeView` uses the camera through AVFoundation, `MapViewMoleculeView` wraps a UIKit `MKMapView` from MapKit, `ChartMoleculeView` draws with Apple's Charts framework, and `UploadDropZoneMoleculeView` lets the user pick files with the help of UniformTypeIdentifiers.

## Key concepts

- **Molecule.** A grouped container styled by tokens only, per the tier comment in the files.
- **Delegating molecule.** A molecule that maps its props to another pattern and calls that renderer, such as `flex` and `icon_button`.
- **Shared states.** `empty_state`, `error_state` and `loading_state` give lists and charts one look for no data, failure and waiting.
- **Phone forms of web components.** Several files describe themselves as the phone form of a web component. `activity_rail.swift` is the compact activity rail, and `avl_state_machine.swift` shows a trait's states and transitions as lists instead of a graph.
- **Platform wrappers.** `map_view.swift` and `qr_scanner.swift` wrap UIKit views, because SwiftUI alone does not give those features here.
- **Lesson and survey blocks.** `quiz_block`, `reflection_block`, `likert_scale` and `matrix_question` draw learning and survey content.
- **AVL molecules.** The `avl_*` files draw the Almadar visual language. `AvlGlyphShape` is a SwiftUI `Shape`, so a glyph scales to any size.

## How the code is organised

All files sit directly in this folder. They fall into these groups.

| Group | Examples | What they hold |
|---|---|---|
| Forms | [form_field](form_field.swift.md), [form_layout](form_layout.swift.md), [form_actions](form_actions.swift.md), [form_section_header](form_section_header.swift.md), [input_group](input_group.swift.md), [tag_input](tag_input.swift.md), [relation_select](relation_select.swift.md), [number_stepper](number_stepper.swift.md), [repeatable_form_section](repeatable_form_section.swift.md), [signature_pad](signature_pad.swift.md) | Pieces and helpers for building form screens. |
| Lists, grids and tables | [data_list](data_list.swift.md), [data_grid](data_grid.swift.md), [table_view](table_view.swift.md), [sortable_list](sortable_list.swift.md), [swipeable_row](swipeable_row.swift.md), [file_tree](file_tree.swift.md), [grid](grid.swift.md), [simple_grid](simple_grid.swift.md) | Row and card collections. |
| Charts and statistics | [chart](chart.swift.md), [line_chart](line_chart.swift.md), [chart_legend](chart_legend.swift.md), [meter](meter.swift.md), [stat_display](stat_display.swift.md), [stat_badge](stat_badge.swift.md), [gantt](gantt.swift.md), [animated_counter](animated_counter.swift.md) | Drawn charts and number displays. |
| Navigation | [navigation](navigation.swift.md), [sidebar](sidebar.swift.md), [header](header.swift.md), [tabs](tabs.swift.md), [breadcrumb](breadcrumb.swift.md), [pagination](pagination.swift.md), [menu](menu.swift.md), [top_nav_item](top_nav_item.swift.md), [command_palette](command_palette.swift.md) | Bars, menus and paging. |
| Overlays and panels | [modal](modal.swift.md), [drawer](drawer.swift.md), [side_panel](side_panel.swift.md), [popover](popover.swift.md), [tooltip](tooltip.swift.md), [lightbox](lightbox.swift.md), [confirm_dialog](confirm_dialog.swift.md), [notification](notification.swift.md), [alert](alert.swift.md) | Panels, dialogs and messages. |
| Layout and containers | [container](container.swift.md), [section](section.swift.md), [split](split.swift.md), [flex](flex.swift.md), [accordion](accordion.swift.md), [carousel](carousel.swift.md), [page_header](page_header.swift.md), [page_transition](page_transition.swift.md), [pull_to_refresh](pull_to_refresh.swift.md) | Structure and motion. |
| Documentation | [doc_sidebar](doc_sidebar.swift.md), [doc_toc](doc_toc.swift.md), [doc_search](doc_search.swift.md), [doc_breadcrumb](doc_breadcrumb.swift.md), [doc_pagination](doc_pagination.swift.md), [document_viewer](document_viewer.swift.md), [document_panel](document_panel.swift.md), [markdown_content](markdown_content.swift.md), [rich_text_editor](rich_text_editor.swift.md) | Pages of documentation and text editing. |
| Lessons and surveys | [quiz_block](quiz_block.swift.md), [bloom_quiz_block](bloom_quiz_block.swift.md), [activation_block](activation_block.swift.md), [reflection_block](reflection_block.swift.md), [connection_block](connection_block.swift.md), [likert_scale](likert_scale.swift.md), [matrix_question](matrix_question.swift.md), [branching_logic_builder](branching_logic_builder.swift.md), [content_renderer](content_renderer.swift.md) | Learning blocks and survey questions. |
| Agents and history | [agent_chat_feed](agent_chat_feed.swift.md), [agent_activity_feed](agent_activity_feed.swift.md), [agent_activity_row](agent_activity_row.swift.md), [commit_row](commit_row.swift.md), [change_list](change_list.swift.md), [version_diff](version_diff.swift.md), [code_block](code_block.swift.md) | Agent steps, version history and code. |
| AVL diagrams | [avl_glyph](avl_glyph.swift.md), [avl_state_machine](avl_state_machine.swift.md), [avl_transition_detail](avl_transition_detail.swift.md), [avl_transition_explainer](avl_transition_explainer.swift.md), [behavior_view](behavior_view.swift.md), [state_json_view](state_json_view.swift.md), [module_card](module_card.swift.md) | Views of orbitals, traits and transitions. |
| Games | [game_hud](game_hud.swift.md), [game_menu](game_menu.swift.md), [control_grid](control_grid.swift.md), [sequence_bar](sequence_bar.swift.md), [trait_slot](trait_slot.swift.md), [fx_overlay](fx_overlay.swift.md), [action_palette](action_palette.swift.md) | Game screens and effects. |
| Device features and import | [qr_scanner](qr_scanner.swift.md), [map_view](map_view.swift.md), [upload_drop_zone](upload_drop_zone.swift.md), [import_source_picker](import_source_picker.swift.md), [import_progress](import_progress.swift.md), [import_preview_tree](import_preview_tree.swift.md) | Camera, map, file picking and data import. |
| States and small parts | [empty_state](empty_state.swift.md), [error_state](error_state.swift.md), [loading_state](loading_state.swift.md), [skeleton](skeleton.swift.md), [error_boundary](error_boundary.swift.md), [icon_button](icon_button.swift.md), [progress_dots](progress_dots.swift.md), [star_rating](star_rating.swift.md) | Shared states and small controls. |

## Reading order

1. [`empty_state.swift`](empty_state.swift.md), a small molecule that other molecules use.
2. [`modal.swift`](modal.swift.md), to see a molecule with a title bar, body, footer and its events.
3. [`data_list.swift`](data_list.swift.md), for a list with several looks and an empty state.
4. [`chart.swift`](chart.swift.md), for a molecule built on Apple's Charts framework.
5. [`flex.swift`](flex.swift.md) and [`icon_button.swift`](icon_button.swift.md), to see how a molecule hands over to another pattern.
6. [`avl_state_machine.swift`](avl_state_machine.swift.md), for the phone version of a diagram.

## For contributors

**Same rules as every renderer.** A molecule draws its props and sends events. Data, order and visibility come from the program. The kernel owns the behavior.

**Reuse before writing.** Use the empty, error and loading state molecules for those states, and take colours and spacing from `AtomKit`. A second copy of a mechanism is a defect.

**Adding a molecule.** Add the view and its renderer function here, add its entry to [`CorePatternRegistry.swift`](../CorePatternRegistry.swift.md), and add the same pattern to the Android shell. Molecules that use a platform service, such as the camera or the map, show where iOS differs from Android, so keep the pattern's props the same on both.

**Tests.** The crate's `tests/renderer_coverage.rs` checks that every per-pattern source in the renderer pack is a covered, non-placeholder renderer.
