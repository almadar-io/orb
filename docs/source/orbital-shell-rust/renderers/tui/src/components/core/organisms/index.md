# renderers/tui/src/components/core/organisms

This folder holds the large terminal renderers: forms, the dock layout, detail panels, slots, a timeline and developer panels. There are 25. Each file draws one pattern into a terminal rectangle with ratatui. All of them are generated.

## Where it sits

```mermaid
flowchart TD
  org[organisms]
  reg[register.rs]
  org --> reg
  reg --> lib[tui lib.rs]
```

Arrows point from a thing to the things that use it. The folder is a child of [`core`](../index.md), next to [`atoms`](../atoms/index.md) and [`molecules`](../molecules/index.md) (see the [crate index](../../../../../../index.md)). The parent `register.rs` ([lesson](../register.rs.md)) names each renderer type through these modules, and [`lib.rs`](../../../lib.rs.md) calls it.

## What it does, in plain terms

Organisms are the biggest patterns on a page, but the terminal versions stay simple. The [form](form.rs.md) draws a title and its fields as lines inside a bordered block. The [dock_layout](dock_layout.rs.md) checks which regions are present in the props with a small closure named `has`, and lays them out. The slot renderers ([drawer_slot](drawer_slot.rs.md), [modal_slot](modal_slot.rs.md), [toast_slot](toast_slot.rs.md)) show the content a trait placed in a slot.

## Key concepts

- **Organism renderer.** A unit struct with a `NAME` constant and a `PatternRenderer` impl that draws into a `Frame` and `Rect`.
- **Region check.** In [dock_layout](dock_layout.rs.md), a closure `has` reports whether a region key is present in the props.
- **Slot.** A named place where a trait puts content. The slot renderers draw it.
- **Duplicate type names.** [form](form.rs.md) and [form_section](form_section.rs.md) both export a type called `FormRenderer`, so the register file imports the second as `FormSectionRenderer`.
- **Generated header.** Each file says `generate-rust-renderers.ts` wrote it with the `tui` backend.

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

1. [`mod.rs`](mod.rs.md), for the list of 25.
2. [`form.rs`](form.rs.md), for a renderer that builds lines and spans.
3. [`dock_layout.rs`](dock_layout.rs.md), for a renderer that checks regions.
4. [`detail_panel.rs`](detail_panel.rs.md), for a content panel.
5. [`runtime_debugger.rs`](runtime_debugger.rs.md), for a tool panel.

## For contributors

**Do not edit by hand.** All 25 files are generated. Change the generator or the pattern source and rerun `generate-rust-renderers.ts` with the `tui` backend.

**Registration.** The generator rewrites `mod.rs` and `register.rs` from the files on disk. A file missing from `mod.rs` is never compiled.

**Hand-written replacements.** If a terminal host needs a richer version, register a hand-written renderer under the same pattern name in `register_defaults` of [`lib.rs`](../../../lib.rs.md). It replaces the generated one.

**Parity.** The [Dioxus organisms](../../../../../dioxus/src/components/core/organisms/index.md) cover the same patterns for the desktop.
