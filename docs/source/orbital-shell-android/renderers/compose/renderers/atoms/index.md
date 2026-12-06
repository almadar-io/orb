# renderers/compose/renderers/atoms

This folder holds the smallest Compose renderers of the Android shell: single controls such as buttons, inputs and labels, layout atoms such as stacks and boxes, and a few game and effect atoms. There are 55 files, one per pattern. The header comment of each file calls the tier "a single Material 3 control".

## Where it sits

```mermaid
flowchart LR
  kit[AtomKit · AlmadarTheme]
  atoms[atoms/]
  mols[molecules/]
  reg[CorePatternRegistry]
  kit --> atoms
  atoms --> reg
  atoms --> mols
```

Arrows point from a thing to the things that use it. The atoms read their theme and helpers from the shared files in the parent folder, [renderers/compose/renderers](../index.md), and `CorePatternRegistry` lists them by pattern name. Larger renderers build on them: the [molecules](../molecules/index.md) folder uses atoms such as the button, and `icon_button.kt` for example translates its props into props for `ButtonRenderer`. The crate index is [orbital-shell-android](../../../../index.md). The iOS twin is [atoms in orbital-shell-ios](../../../../../orbital-shell-ios/renderers/swiftui/renderers/atoms/index.md).

## What it does, in plain terms

Each file defines one function named after its pattern, such as `ButtonRenderer` or `BadgeRenderer`. It takes the pattern's props as JSON, a `Modifier` and an `onEvent` callback. It reads the props, asks `AtomKit` for colours, spacing and type from the theme, draws the control, and reports user actions through `onEvent`.

Many atoms wrap a Material 3 control and add the theme and the events. `InputRenderer` wraps `OutlinedTextField`, and `CardRenderer` draws a Material card. Others draw their own shapes, such as `SwitchRenderer`, which draws its own track and thumb so the theme controls the look, and `SparklineRenderer`, which uses a `Canvas`.

Atoms hold no business logic. Some are controlled from the outside: `TimerDisplayRenderer` does not count time, the host sends the seconds, and `GameAudioCueRenderer` plays a sound plan the kernel has already made.

## Key concepts

- **Atom.** One control or wrapper that draws a single pattern. It is the smallest tier of the renderer library.
- **Renderer signature.** Props as a JSON element, a `Modifier` and an `onEvent` callback. Every atom has it.
- **Layout atoms.** `StackRenderer` is the one layout atom behind `hstack` and `vstack`. `hstack.kt` and `vstack.kt` do no layout themselves. `BoxRenderer`, `CenterRenderer` and `SpacerRenderer` cover the other basic layouts.
- **Wrapper atoms.** `ConditionalWrapperRenderer`, `PresenceRenderer` and `TraitFrameRenderer` wrap children to show them on a condition, animate their entry and exit, or name the trait that draws them.
- **Event dispatch.** Atoms report user actions through `onEvent`. `ControlButtonRenderer` sends one event on press and another on release.
- **Game atoms.** Controls and displays for games and stories, such as `HealthBarRenderer`, `ScoreDisplayRenderer` and `DialogueBubbleRenderer`.

## How the code is organised

All files sit directly in this folder. They fall into these groups.

| Group | Examples | What they hold |
|---|---|---|
| Text and labels | [typography](typography.kt.md), [label](label.kt.md), [section_header](section_header.kt.md), [typewriter_text](typewriter_text.kt.md), [text_highlight](text_highlight.kt.md) | Text with variants and sizes, captions, headings and animated text. |
| Buttons and choices | [button](button.kt.md), [control_button](control_button.kt.md), [choice_button](choice_button.kt.md), [filter_pill](filter_pill.kt.md), [theme_toggle](theme_toggle.kt.md) | Clickable controls and pills. `ButtonRenderer` handles variants, sizes, icons, a loading state and link navigation. |
| Form fields | [input](input.kt.md), [textarea](textarea.kt.md), [select](select.kt.md), [checkbox](checkbox.kt.md), [radio](radio.kt.md), [switch](switch.kt.md), [range_slider](range_slider.kt.md) | Inputs that report changes as events. |
| Layout | [stack](stack.kt.md), [hstack](hstack.kt.md), [vstack](vstack.kt.md), [box](box.kt.md), [center](center.kt.md), [spacer](spacer.kt.md), [divider](divider.kt.md), [aside](aside.kt.md) | Containers and spacing. |
| Surfaces and overlays | [card](card.kt.md), [dialog](dialog.kt.md), [overlay](overlay.kt.md), [atlas_panel](atlas_panel.kt.md), [flip_container](flip_container.kt.md) | Framed boxes and scrims. `DialogRenderer` draws only the box, not a window. |
| Media and icons | [image](image.kt.md), [icon](icon.kt.md), [avatar](avatar.kt.md), [animated_graphic](animated_graphic.kt.md), [pattern_tile](pattern_tile.kt.md) | Pictures, icons and drawn tiles. |
| Status and progress | [badge](badge.kt.md), [status_dot](status_dot.kt.md), [progress_bar](progress_bar.kt.md), [spinner](spinner.kt.md), [sparkline](sparkline.kt.md), [trend_indicator](trend_indicator.kt.md) | Small indicators. |
| Motion and wrappers | [animated_reveal](animated_reveal.kt.md), [presence](presence.kt.md), [confetti_effect](confetti_effect.kt.md), [conditional_wrapper](conditional_wrapper.kt.md), [trait_frame](trait_frame.kt.md), [infinite_scroll_sentinel](infinite_scroll_sentinel.kt.md) | Wrappers that animate, gate or tag their children. |
| Games and schedules | [health_bar](health_bar.kt.md), [score_display](score_display.kt.md), [timer_display](timer_display.kt.md), [dialogue_bubble](dialogue_bubble.kt.md), [game_audio_cue](game_audio_cue.kt.md), [day_cell](day_cell.kt.md), [time_slot_cell](time_slot_cell.kt.md), [law_reference_tooltip](law_reference_tooltip.kt.md) | Game and calendar pieces. |

## Reading order

1. [`typography.kt`](typography.kt.md), the general text atom, to see the usual renderer shape.
2. [`button.kt`](button.kt.md), the main clickable control, to see props, theme tokens and event dispatch together.
3. [`stack.kt`](stack.kt.md), then [`hstack.kt`](hstack.kt.md), to see how one layout atom serves two patterns.
4. [`input.kt`](input.kt.md), to see a form field that wraps a Material control.
5. [`game_audio_cue.kt`](game_audio_cue.kt.md), for an atom that draws nothing and plays a sound plan.

## For contributors

**Keep atoms pure.** An atom draws its props and sends events. Anything that decides what happens belongs in the program or in orbital-core.

**Use the shared helpers.** Colours, spacing, type and ids come from `AtomKit` and the theme in the parent folder. A literal colour or size in an atom breaks theming.

**Adding an atom.** Write the renderer function in this folder with the standard three parameters, then add its entry to [`CorePatternRegistry.kt`](../CorePatternRegistry.kt.md). Add the matching SwiftUI view to the iOS shell so the pattern lists stay equal.

**Source of truth.** This folder is part of the renderer pack that the shell ships as `almadar-renderers-android`. The crate's `tests/renderer_coverage.rs` checks that each per-pattern source in the pack is a covered, non-placeholder renderer.
