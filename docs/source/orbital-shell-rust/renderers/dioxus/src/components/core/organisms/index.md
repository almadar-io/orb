# renderers/dioxus/src/components/core/organisms

This folder holds the large renderers of the Dioxus desktop renderer: forms, the dock layout, detail panels, slots for drawers and modals, a timeline, and some developer panels. There are 25 of them. Each draws one pattern, often by composing atoms and molecules.

## Where it sits

```mermaid
flowchart TD
  atoms[atoms]
  mol[molecules]
  org[organisms]
  reg[register.rs]
  atoms --> org
  mol --> org
  org --> reg
```

Arrows point from a thing to the things that use it. The folder is a child of [`core`](../index.md), inside [`components`](../../index.md) of the [orbital-shell-rust](../../../../../../index.md) Dioxus renderer. Its siblings are [`atoms`](../atoms/index.md) and [`molecules`](../molecules/index.md). For example [chat_bar](chat_bar.rs.md) borrows helpers from the molecules. [`register.rs`](../register.rs.md) registers every organism.

## What it does, in plain terms

Organisms are the biggest patterns a page puts on screen. The [form](form.rs.md) reads a form declaration and builds a tree of label, input and button specs for the registry to draw. The [dock_layout](dock_layout.rs.md) draws an app frame with a rail, sidebars, a main area, a bottom panel and a status bar. The slot renderers ([drawer_slot](drawer_slot.rs.md), [modal_slot](modal_slot.rs.md), [toast_slot](toast_slot.rs.md)) show what a trait has placed in a named slot.

Some organisms only redirect. [form_section](form_section.rs.md) maps to the same form component, and [layers_panel](layers_panel.rs.md) rewrites its request as a file tree.

## Key concepts

- **Slot.** A named place where a trait puts content. The slot renderers open a drawer, a modal or a toast around that content.
- **SplitFrame.** [split_pane](split_pane.rs.md) holds `SplitFrame`, the resizable split that the dock layout also uses.
- **Debug panels.** [runtime_debugger](runtime_debugger.rs.md) has an inline mode and a verify mode and draws nothing otherwise. [orb_inspector](orb_inspector.rs.md) shows details of a selected node of a program.
- **Agent trace.** [subagent_trace_panel](subagent_trace_panel.rs.md) shows what a coordinator agent and its subagents did.
- **Lesson segments.** [segment_renderer](segment_renderer.rs.md) composes each lesson segment over its block pattern.
- **Generated organisms.** [dashboard_grid](dashboard_grid.rs.md), [flow_canvas](flow_canvas.rs.md), [master_detail_layout](master_detail_layout.rs.md), [state_machine_view](state_machine_view.rs.md), [tabbed_container](tabbed_container.rs.md), [ui_slot_component](ui_slot_component.rs.md) and [ui_slot_renderer](ui_slot_renderer.rs.md) carry a generated header.

## How the code is organised

| Kind | Files |
|---|---|
| Forms | [form](form.rs.md), [form_section](form_section.rs.md) |
| Layout frames | [dock_layout](dock_layout.rs.md), [split_pane](split_pane.rs.md), [master_detail_layout](master_detail_layout.rs.md), [tabbed_container](tabbed_container.rs.md), [dashboard_grid](dashboard_grid.rs.md) |
| Slots | [drawer_slot](drawer_slot.rs.md), [modal_slot](modal_slot.rs.md), [toast_slot](toast_slot.rs.md), [ui_slot_component](ui_slot_component.rs.md), [ui_slot_renderer](ui_slot_renderer.rs.md) |
| Content panels | [detail_panel](detail_panel.rs.md), [stat_card](stat_card.rs.md), [timeline](timeline.rs.md), [media_gallery](media_gallery.rs.md), [segment_renderer](segment_renderer.rs.md) |
| Agent and code | [chat_bar](chat_bar.rs.md), [code_runner_panel](code_runner_panel.rs.md), [subagent_trace_panel](subagent_trace_panel.rs.md) |
| Program tools | [orb_inspector](orb_inspector.rs.md), [runtime_debugger](runtime_debugger.rs.md), [state_machine_view](state_machine_view.rs.md), [flow_canvas](flow_canvas.rs.md), [layers_panel](layers_panel.rs.md) |

The module list is in [`mod.rs`](mod.rs.md).

## Reading order

1. [`mod.rs`](mod.rs.md), for the list.
2. [`form.rs`](form.rs.md), to see spec composition at scale.
3. [`split_pane.rs`](split_pane.rs.md), then [`dock_layout.rs`](dock_layout.rs.md), for resizable frames.
4. [`drawer_slot.rs`](drawer_slot.rs.md) and [`modal_slot.rs`](modal_slot.rs.md), for slots.
5. [`detail_panel.rs`](detail_panel.rs.md), for a content panel.
6. [`runtime_debugger.rs`](runtime_debugger.rs.md), for a tool panel.

## For contributors

**Add an organism in two steps.** Create the file and add a `pub mod` line to [`mod.rs`](mod.rs.md). Without the line the file is never compiled.

**Watch for duplicate type names.** `form_section` exports a type also called `FormRenderer`, so `register.rs` imports it as `FormSectionRenderer`.

**Generated files are edited at the template.** The seven organisms with a generated header are rewritten by the pattern-sync generator. The rest are hand-written ports of the web components.

**Tests.** The dock layout has drag tests that use the default registry, which `register_dioxus` fills.
