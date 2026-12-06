# renderers/swiftui/renderers/organisms

This folder holds the largest SwiftUI renderers of the iOS shell: whole panels and layouts such as forms, detail panels, split panes, dashboards, timelines and the slot renderers that fill a page's drawer, modal and toast areas. There are 24 files. The header comment of each file calls the tier "a List/Form/ScrollView fragment".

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

Arrows point from a thing to the things that use it. Organisms use the shared helpers of the parent folder, [renderers/swiftui/renderers](../index.md), and some delegate to the [molecules](../molecules/index.md). `CorePatternRegistry` lists them by pattern name. The crate index is [orbital-shell-ios](../../../../index.md). The Android twin is [organisms in orbital-shell-android](../../../../../orbital-shell-android/renderers/compose/renderers/organisms/index.md).

## What it does, in plain terms

An organism draws a part of a screen that holds a lot of content or state. Most are a `View` struct named `<Pattern>OrganismView`, with the props, an `onEvent` closure and usually the theme from the environment. A few are a free function, such as `FormRenderer` and `LayersPanelRenderer`.

Several organisms are thin. `TabbedContainerRenderer` translates its props for the tabs molecule and delegates to it. `FormRenderer` is the shortest renderer in the tier: it hands everything to the form section organism, which draws the fields, collapsible sections, validation and the submit and cancel buttons.

The slot organisms fill named places where the runtime mounts content. `DrawerSlotOrganismView` presents its content in a side drawer, `ModalSlotOrganismView` wraps it in a titled dialog card with a close button, and `ToastSlotOrganismView` shows a transient notification.

Others do real layout. `SplitPaneOrganismView` defines its own `Layout`, `AtomSplitLayout`, for two panes with a draggable handle. `MasterDetailLayoutOrganismView` shows a list beside a detail pane on wide screens and one at a time on compact ones. `DockLayoutOrganismView` draws an IDE style frame and switches to slide-in panels on narrow screens.

A group of organisms shows the program itself: `LayersPanelRenderer`, `RuntimeDebuggerOrganismView` and the flow canvas list orbitals, traits and states as text and buttons. The flow canvas does not draw a node graph on iOS.

## Key concepts

- **Organism.** A renderer for a large piece of a screen. Several wrap or delegate to molecules.
- **Slot organism.** A renderer for a named place in a page where the runtime puts content. `UISlotRendererOrganismView` draws a slot's children, or a loading skeleton or an error state in their place, and `UISlotComponentOrganismView` shows a slot's content or a skeleton, an error or a fallback.
- **Form pair.** `FormRenderer` is the entry point. The form section organism does the work, and `form.swift` reuses it.
- **Responsive layout.** `MasterDetailLayoutOrganismView` and `DockLayoutOrganismView` change with the horizontal size class or the width.
- **Segments.** The segment renderer turns a list of lesson segments, such as markdown, code, quiz and reflection, into the right child pattern nodes.
- **Agent panels.** `ChatBarOrganismView` is the chat input bar, and the subagent trace panel shows what an agent run did, as an overlay list or a timeline tab with a detail modal.

## How the code is organised

All files sit directly in this folder.

| Group | Files | What they hold |
|---|---|---|
| Forms | [form](form.swift.md), [form_section](form_section.swift.md) | The form entry point and the form drawing and validation. |
| Records and statistics | [detail_panel](detail_panel.swift.md), [stat_card](stat_card.swift.md), [timeline](timeline.swift.md), [media_gallery](media_gallery.swift.md), [dashboard_grid](dashboard_grid.swift.md) | One record, statistic cards, events along a line, an image grid and a dashboard. |
| Layouts | [split_pane](split_pane.swift.md), [master_detail_layout](master_detail_layout.swift.md), [dock_layout](dock_layout.swift.md), [tabbed_container](tabbed_container.swift.md) | Multi-pane screen structure. |
| Slots | [ui_slot_renderer](ui_slot_renderer.swift.md), [ui_slot_component](ui_slot_component.swift.md), [drawer_slot](drawer_slot.swift.md), [modal_slot](modal_slot.swift.md), [toast_slot](toast_slot.swift.md) | Renderers for the named page slots. |
| Program views | [orb_inspector](orb_inspector.swift.md), [layers_panel](layers_panel.swift.md), [flow_canvas](flow_canvas.swift.md), [runtime_debugger](runtime_debugger.swift.md) | Orbitals, traits, pages and running state as text and buttons. |
| Lessons and code | [segment_renderer](segment_renderer.swift.md), [code_runner_panel](code_runner_panel.swift.md) | Typed lesson segments, and code that can be edited and run. |
| Agents | [chat_bar](chat_bar.swift.md), [subagent_trace_panel](subagent_trace_panel.swift.md) | Chat input and the trace of a coordinator and its subagents. |

## Reading order

1. [`form.swift`](form.swift.md), the shortest organism, which only hands over to a sibling.
2. [`form_section.swift`](form_section.swift.md), to see the real work: fields, validation and events.
3. [`tabbed_container.swift`](tabbed_container.swift.md), to see an organism that adapts a molecule.
4. [`ui_slot_renderer.swift`](ui_slot_renderer.swift.md), then [`modal_slot.swift`](modal_slot.swift.md), to see how page slots are drawn.
5. [`master_detail_layout.swift`](master_detail_layout.swift.md), for a layout that changes with the size class.
6. [`subagent_trace_panel.swift`](subagent_trace_panel.swift.md), for the agent trace view.

## For contributors

**Draw, do not decide.** An organism shows what the program sends and reports events. What a submit does is the program's business, not the form's.

**Prefer delegation.** If a renderer can map its props to a molecule, do that, as the tabbed container does. Do not copy a molecule's drawing code.

**Adding an organism.** Write the view here, add its entry to [`CorePatternRegistry.swift`](../CorePatternRegistry.swift.md), and add the twin Compose renderer in the Android shell. The crate's `tests/slot_role_parity.rs` checks that the emitted Swift `slotRole()` classifier agrees with `orbital_core::slots::slot_role` for every canonical slot name.

**Tests.** `tests/renderer_coverage.rs` checks that each per-pattern source in the renderer pack is a covered, non-placeholder renderer.
