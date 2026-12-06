# renderers/dioxus/src/components/game

This folder holds the Dioxus renderers for game patterns: score displays, health bars, dialogue bubbles, touch controls, action palettes and the full-screen game shell. It mirrors the game components of the web almadar-ui library and has the same atom, molecule, organism and template split as the core folder.

## Where it sits

```mermaid
flowchart TD
  comps[components]
  game[game]
  reg[registry.rs]
  comps --> game
  game --> reg
```

Arrows point from a thing to the things that use it. The folder is a child of [`components`](../index.md), next to [`core`](../core/index.md). Its [`asset_panel.rs`](asset_panel.rs.md) is used by the health bar and other game renderers. The default registry in [`registry.rs`](../../registry.rs.md) calls this folder's `register_dioxus`, after the core one. See the [crate index](../../../../../index.md).

## What it does, in plain terms

Game screens use the same registry as the rest of the app. Atoms draw single things: a [health_bar](atoms/health_bar.rs.md) as hearts, a bar or text, a [score_display](atoms/score_display.rs.md), a [dialogue_bubble](atoms/dialogue_bubble.rs.md), a round [control_button](atoms/control_button.rs.md). Molecules combine them: a [control_grid](molecules/control_grid.rs.md) of touch buttons, a [game_menu](molecules/game_menu.rs.md) title screen, an [action_palette](molecules/action_palette.rs.md) of draggable tiles. The one template, [game_shell](templates/game_shell.rs.md), is the full-screen frame with a background, a top bar, corner control areas and an overlay.

The organisms folder is empty: [its mod.rs](organisms/mod.rs.md) holds only a doc comment so the tree keeps its shape.

## Key concepts

- **Generated register.** [`register.rs`](register.rs.md) imports three renderers (`ScoreDisplayRenderer`, `StatBadgeRenderer`, `StateJsonViewRenderer`) and registers them.
- **Extra registration.** The default registry registers other game renderers itself, behind feature flags: for example the game audio cue and the action palette, action tile, sequence bar and trait slot.
- **`fill_parent`.** The function in [`asset_panel.rs`](asset_panel.rs.md). It draws an asset to fill its parent, with one body for native builds and one for the rest.
- **Audio cue.** [game_audio_cue](atoms/game_audio_cue.rs.md) draws nothing and keeps an audio session in step with its props.
- **Stat badge.** [stat_badge](molecules/stat_badge.rs.md) shows a value as a number, text or a bar of hearts.

## How the code is organised

| Path | What it holds |
|---|---|
| [`mod.rs`](mod.rs.md) | Declares `asset_panel`, `register`, and the four tier folders. |
| [`register.rs`](register.rs.md) | Generated wiring for three renderers. |
| [`asset_panel.rs`](asset_panel.rs.md) | `fill_parent`. |
| `atoms/` | [choice_button](atoms/choice_button.rs.md), [control_button](atoms/control_button.rs.md), [dialogue_bubble](atoms/dialogue_bubble.rs.md), [game_audio_cue](atoms/game_audio_cue.rs.md), [game_audio_toggle](atoms/game_audio_toggle.rs.md), [health_bar](atoms/health_bar.rs.md), [score_display](atoms/score_display.rs.md), [timer_display](atoms/timer_display.rs.md). |
| `molecules/` | [action_palette](molecules/action_palette.rs.md), [action_tile](molecules/action_tile.rs.md), [control_grid](molecules/control_grid.rs.md), [game_menu](molecules/game_menu.rs.md), [sequence_bar](molecules/sequence_bar.rs.md), [stat_badge](molecules/stat_badge.rs.md), [state_json_view](molecules/state_json_view.rs.md), [trait_slot](molecules/trait_slot.rs.md). |
| `organisms/` | Empty placeholder, [mod.rs](organisms/mod.rs.md). |
| `templates/` | [game_shell](templates/game_shell.rs.md). |

## Reading order

1. [`mod.rs`](mod.rs.md), for the layout.
2. [`register.rs`](register.rs.md), to see what the generated step covers.
3. [`atoms/score_display.rs`](atoms/score_display.rs.md) and [`atoms/health_bar.rs`](atoms/health_bar.rs.md), for simple game atoms.
4. [`asset_panel.rs`](asset_panel.rs.md), for the native versus generic split.
5. [`molecules/control_grid.rs`](molecules/control_grid.rs.md), which builds child specs.
6. [`templates/game_shell.rs`](templates/game_shell.rs.md), for the full frame.

## For contributors

**Declare first.** A new game file needs a `pub mod` line in its folder's `mod.rs`.

**`register.rs` is generated.** Never edit it by hand. Only `state_json_view` and the register file itself carry a generated header here; the other game renderers are hand-written. The generated register covers three, and the default registry registers more behind feature flags.

**Mind the feature flags.** Audio and drag renderers are registered behind features in the registry, so a missing pattern in a build may be a feature, not a bug.

**Keep the web parity.** Game renderers mirror the web components of the same name, so change both together.
