# renderers/swiftui/renderers/atoms

This folder holds the smallest SwiftUI renderers of the iOS shell: single controls such as buttons, inputs and labels, layout atoms such as stacks and boxes, and a few game and effect atoms. There are 55 files, one per pattern. The header comment of each file calls the tier "a single SwiftUI control".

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

Arrows point from a thing to the things that use it. The atoms read their theme and helpers from the shared files in the parent folder, [renderers/swiftui/renderers](../index.md), and `CorePatternRegistry` lists them by pattern name. Larger renderers build on them: the [molecules](../molecules/index.md) folder uses atoms, and `icon_button.swift` for example delegates to the shared `ButtonRenderer`. The crate index is [orbital-shell-ios](../../../../index.md). The Android twin is [atoms in orbital-shell-android](../../../../../orbital-shell-android/renderers/compose/renderers/atoms/index.md).

## What it does, in plain terms

Each file defines the view for one pattern, such as `ButtonAtomView` or `StackAtomView`. The view holds the pattern's props as an `AnyCodable` value and an `onEvent` closure, and usually reads the theme from the SwiftUI environment. A small function, such as `ButtonRenderer`, builds the view for the registry. The view reads its props, asks `AtomKit` for colours, spacing and type, draws the control and reports user actions through `onEvent`.

Some atoms wrap a native control and add the theme and the events. `InputAtomView` is mostly a switch on the `inputType` prop that hands the work to the right control. Others draw their own look. `SwitchAtomView` uses a custom toggle style, `AtomSwitchStyle`, and `SparklineAtomView` draws a `Shape`.

Atoms hold no business logic. `GameAudioCueRenderer` plays a sound plan that a std audio cue has already resolved, through AVFoundation, and does not decide what to play.

## Key concepts

- **Atom.** One control or wrapper that draws a single pattern. It is the smallest tier of the renderer library.
- **Atom view.** A SwiftUI `View` struct named `<Pattern>AtomView`, holding props and `onEvent`.
- **Layout atoms.** `StackAtomView` is the main layout atom, with its own `AtomFlowLayout`. The `hstack` and `vstack` patterns are thin aliases that call `StackRenderer`. `BoxRenderer`, `CenterRenderer` and `SpacerRenderer` cover the other basic layouts.
- **Wrapper atoms.** `ConditionalWrapperRenderer`, `PresenceRenderer` and `TraitFrameRenderer` wrap children to show them on a condition, animate their entry and exit, or name the trait that draws them.
- **Shared text atom.** Many other renderers draw text through `AtomKit.typo`, which builds props and calls `TypographyRenderer`.
- **Game atoms.** Controls and displays for games and stories, such as `HealthBarRenderer`, `ScoreDisplayRenderer` and `DialogueBubbleRenderer`.

## How the code is organised

All files sit directly in this folder. They fall into these groups.

| Group | Examples | What they hold |
|---|---|---|
| Text and labels | [typography](typography.swift.md), [label](label.swift.md), [section_header](section_header.swift.md), [typewriter_text](typewriter_text.swift.md), [text_highlight](text_highlight.swift.md) | Text with variants and sizes, captions, headings and animated text. |
| Buttons and choices | [button](button.swift.md), [control_button](control_button.swift.md), [choice_button](choice_button.swift.md), [filter_pill](filter_pill.swift.md), [theme_toggle](theme_toggle.swift.md) | Clickable controls and pills. |
| Form fields | [input](input.swift.md), [textarea](textarea.swift.md), [select](select.swift.md), [checkbox](checkbox.swift.md), [radio](radio.swift.md), [switch](switch.swift.md), [range_slider](range_slider.swift.md) | Inputs that report changes as events. |
| Layout | [stack](stack.swift.md), [hstack](hstack.swift.md), [vstack](vstack.swift.md), [box](box.swift.md), [center](center.swift.md), [spacer](spacer.swift.md), [divider](divider.swift.md), [aside](aside.swift.md) | Containers and spacing. |
| Surfaces and overlays | [card](card.swift.md), [dialog](dialog.swift.md), [overlay](overlay.swift.md), [atlas_panel](atlas_panel.swift.md), [flip_container](flip_container.swift.md) | Framed boxes and scrims. |
| Media and icons | [image](image.swift.md), [icon](icon.swift.md), [avatar](avatar.swift.md), [animated_graphic](animated_graphic.swift.md), [pattern_tile](pattern_tile.swift.md) | Pictures, icons and drawn tiles. |
| Status and progress | [badge](badge.swift.md), [status_dot](status_dot.swift.md), [progress_bar](progress_bar.swift.md), [spinner](spinner.swift.md), [sparkline](sparkline.swift.md), [trend_indicator](trend_indicator.swift.md) | Small indicators. |
| Motion and wrappers | [animated_reveal](animated_reveal.swift.md), [presence](presence.swift.md), [confetti_effect](confetti_effect.swift.md), [conditional_wrapper](conditional_wrapper.swift.md), [trait_frame](trait_frame.swift.md), [infinite_scroll_sentinel](infinite_scroll_sentinel.swift.md) | Wrappers that animate, gate or tag their children. |
| Games and schedules | [health_bar](health_bar.swift.md), [score_display](score_display.swift.md), [timer_display](timer_display.swift.md), [dialogue_bubble](dialogue_bubble.swift.md), [game_audio_cue](game_audio_cue.swift.md), [day_cell](day_cell.swift.md), [time_slot_cell](time_slot_cell.swift.md), [law_reference_tooltip](law_reference_tooltip.swift.md) | Game and calendar pieces. |
## Reading order

1. [`typography.swift`](typography.swift.md), the general text atom, to see the usual atom shape.
2. [`button.swift`](button.swift.md), the main clickable control, to see props, the theme and event dispatch together.
3. [`stack.swift`](stack.swift.md), then [`hstack.swift`](hstack.swift.md), to see how one layout atom serves two patterns.
4. [`input.swift`](input.swift.md), to see how one atom picks the right control for the field kind.
5. [`game_audio_cue.swift`](game_audio_cue.swift.md), for an atom that plays a sound plan.

## For contributors

**Keep atoms pure.** An atom draws its props and sends events. Anything that decides what happens belongs in the program or in orbital-core.

**Use the shared helpers.** Colours, spacing, type and ids come from `AtomKit` and the theme in the parent folder. A literal colour or size in an atom breaks theming.

**Adding an atom.** Write the view and its renderer function in this folder, then add the entry to [`CorePatternRegistry.swift`](../CorePatternRegistry.swift.md). Add the matching Compose renderer to the Android shell so the pattern lists stay equal.

**Source of truth.** This folder is part of the renderer pack that the shell ships as `almadar-renderers-ios`. The crate's `tests/renderer_coverage.rs` checks that each per-pattern source in the pack is a covered, non-placeholder renderer.
