# renderers/compose/renderers/organisms

This folder holds the largest Compose renderers of the Android shell: whole panels and layouts such as forms, detail panels, split panes, dashboards, timelines and the slot renderers that fill a page's drawer, modal and toast areas. There are 24 files. The header comment of the file calls the tier "a LazyColumn/LazyVerticalGrid fragment".

## Where it sits

```mermaid
flowchart LR
  mols[molecules/]
  orgs[organisms/]
  reg[CorePatternRegistry]
  kit[AtomKit · theme]
  kit --> orgs
  mols --> orgs
  orgs --> reg
```

Arrows point from a thing to the things that use it. Organisms use the shared helpers of the parent folder, [renderers/compose/renderers](../index.md), and call renderers from the [molecules](../molecules/index.md) folder. `CorePatternRegistry` lists them by pattern name. The crate index is [orbital-shell-android](../../../../index.md). The iOS twin is [organisms in orbital-shell-ios](../../../../../orbital-shell-ios/renderers/swiftui/renderers/organisms/index.md).

## What it does, in plain terms

An organism draws a part of a screen that holds a lot of content or state. Each file defines one function named after its pattern, with the usual props, `Modifier` and `onEvent` arguments.

Several organisms are thin. `TabbedContainerRenderer` translates its props for `TabsRenderer` in the molecules folder and draws nothing itself. `FormRenderer` prepares the field list and default event names and hands the rest to `FormSectionRenderer`, which draws the fields, tracks their values, checks required fields and sends submit and cancel events. `DrawerSlotRenderer` and `ModalSlotRenderer` wrap their children in `DrawerRenderer` and `ModalRenderer`, and name the close and cancel events.

Others do real layout. `SplitPaneRenderer` places two panes side by side or stacked, with an optional draggable handle. `MasterDetailLayoutRenderer` shows a list beside a detail pane on wide screens and one at a time on narrow ones. `DockLayoutRenderer` lays out an IDE style frame with a rail, sidebars, a bottom panel and a status bar.

A group of organisms shows the program itself: `OrbInspectorRenderer`, `LayersPanelRenderer`, `FlowCanvasRenderer` and `RuntimeDebuggerRenderer` list orbitals, traits, pages, states and events as text and buttons.

## Key concepts

- **Organism.** A renderer for a large piece of a screen. Several wrap or delegate to molecules.
- **Slot renderer.** A renderer for a named place in a page where the runtime puts content. `UiSlotRendererRenderer` draws the children of a slot one under another, and `UiSlotComponentRenderer` draws one named slot or a fallback when it is empty.
- **Slot wrappers.** `DrawerSlotRenderer`, `ModalSlotRenderer` and `ToastSlotRenderer` fill the drawer, modal and toast slots.
- **Form pair.** `FormRenderer` is the entry point. `FormSectionRenderer` does the work.
- **Responsive layout.** `DashboardGridRenderer` uses column spans in a responsive grid, and `MasterDetailLayoutRenderer` changes with screen width.
- **Segments.** `SegmentRendererRenderer` splits lesson content into typed segments (markdown, code, quiz, activate, connect, reflect and bloom) and sends each to a dedicated renderer.
- **Agent panels.** `ChatBarRenderer` and `SubagentTracePanelRenderer` show an agent chat and what a coordinator and its subagents are doing. The trace panel is the longest renderer in the tier.

## How the code is organised

All files sit directly in this folder.

| Group | Files | What they hold |
|---|---|---|
| Forms | [form](form.kt.md), [form_section](form_section.kt.md) | The form entry point and the form drawing and validation. |
| Records and statistics | [detail_panel](detail_panel.kt.md), [stat_card](stat_card.kt.md), [timeline](timeline.kt.md), [media_gallery](media_gallery.kt.md), [dashboard_grid](dashboard_grid.kt.md) | One record, statistic cards, events along a line, an image grid and a dashboard. |
| Layouts | [split_pane](split_pane.kt.md), [master_detail_layout](master_detail_layout.kt.md), [dock_layout](dock_layout.kt.md), [tabbed_container](tabbed_container.kt.md) | Multi-pane screen structure. |
| Slots | [ui_slot_renderer](ui_slot_renderer.kt.md), [ui_slot_component](ui_slot_component.kt.md), [drawer_slot](drawer_slot.kt.md), [modal_slot](modal_slot.kt.md), [toast_slot](toast_slot.kt.md) | Renderers for the named page slots. |
| Program views | [orb_inspector](orb_inspector.kt.md), [layers_panel](layers_panel.kt.md), [flow_canvas](flow_canvas.kt.md), [runtime_debugger](runtime_debugger.kt.md) | Orbitals, traits, pages and running state as text and buttons. |
| Lessons and code | [segment_renderer](segment_renderer.kt.md), [code_runner_panel](code_runner_panel.kt.md) | Typed lesson segments, and code that can be edited and run. |
| Agents | [chat_bar](chat_bar.kt.md), [subagent_trace_panel](subagent_trace_panel.kt.md) | Chat input and the trace of a coordinator and its subagents. |

## Reading order

1. [`form.kt`](form.kt.md), the shortest organism, which only hands over to a sibling.
2. [`form_section.kt`](form_section.kt.md), to see the real work: fields, values, validation and events.
3. [`tabbed_container.kt`](tabbed_container.kt.md), to see an organism that adapts a molecule.
4. [`ui_slot_renderer.kt`](ui_slot_renderer.kt.md), then [`modal_slot.kt`](modal_slot.kt.md), to see how page slots are drawn.
5. [`master_detail_layout.kt`](master_detail_layout.kt.md), for a layout that changes with screen width.
6. [`subagent_trace_panel.kt`](subagent_trace_panel.kt.md), the biggest renderer, last.

## For contributors

**Draw, do not decide.** An organism shows what the program sends and reports events. Validation in `FormSectionRenderer` handles required fields in the form only. What a submit does is the program's business.

**Prefer delegation.** If a renderer can map its props to a molecule, do that, as `TabbedContainerRenderer` and `DrawerSlotRenderer` do. Do not copy a molecule's drawing code.

**Adding an organism.** Write the function here, add its entry to [`CorePatternRegistry.kt`](../CorePatternRegistry.kt.md), and add the twin SwiftUI view in the iOS shell.

**Tests.** `tests/renderer_coverage.rs` checks that each per-pattern source in the renderer pack is a covered, non-placeholder renderer.
