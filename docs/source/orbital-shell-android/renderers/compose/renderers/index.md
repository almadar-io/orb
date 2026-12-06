# renderers/compose/renderers

This folder is the Compose renderer library of the Android shell. It holds one Kotlin function for each UI pattern, a lookup table that finds the right function from a pattern name, and the shared theme, icon and helper files those functions use. A generated Android app copies this folder in and uses it to draw whatever UI tree the kernel sends.

## Where it sits

```mermaid
flowchart LR
  kit[AtomKit · theme · IconMap]
  atoms[atoms/]
  mols[molecules/]
  orgs[organisms/]
  tpl[templates/]
  reg[CorePatternRegistry]
  common[RenderersCommon]
  kit --> atoms
  kit --> mols
  kit --> orgs
  atoms --> reg
  mols --> reg
  orgs --> reg
  tpl --> reg
  reg --> common
```

Arrows point from a thing to the things that use it. The shared helper files feed the renderers, the renderers are registered in `CorePatternRegistry`, and `RenderChild` in `RenderersCommon` calls the registry to draw each child node. The folder lives under `renderers/compose/` in [orbital-shell-android](../../../index.md). Its Swift twin is [orbital-shell-ios renderers](../../../../orbital-shell-ios/renderers/swiftui/renderers/index.md), which has the same tiers and the same file names. The tier folders have their own indexes: [atoms](atoms/index.md), [molecules](molecules/index.md) and [organisms](organisms/index.md). The `templates/` and `bridge/` folders have no index of their own and are described below.

## What it does, in plain terms

The kernel does not send Android code. It sends a tree of JSON nodes, and each node has a `type` such as `button` or `data-grid`. `RenderChild` reads that type, asks `CorePatternRegistry` for the matching renderer and calls it with the node's props, a Compose `Modifier` and an `onEvent` callback.

Every renderer has that same three-parameter shape. It reads its props with the safe JSON readers from `RenderersCommon`, takes colours, spacing and type from the theme through `AtomKit`, draws Compose elements, and reports user actions by calling `onEvent` with an envelope built by `eventEnvelope`. An unknown pattern name draws a fallback instead of failing.

The registry also wraps every renderer. The wrapper hides a node that its `className` marks as hidden at the current width, tags it with a test id from `VerificationIds`, and applies its declared enter animation.

## Key concepts

- **Pattern renderer.** A Compose function with the signature props, `Modifier`, `onEvent`. There is one per pattern, such as `ButtonRenderer` or `TableViewRenderer`.
- **Tier.** The folder a renderer sits in. The header comments give them as atoms (a single Material 3 control), molecules (a grouped container styled by tokens only), organisms (a lazy list or grid fragment) and templates (content only).
- **CorePatternRegistry.** A singleton map from kebab-case pattern names to renderers, with a wrapping `get` function. Several names can share one renderer, as the canvas names do.
- **Event envelope.** The one shape every renderer sends to `onEvent`: a `sourceTrait` copied from the props, plus an `actionPayload` only when there is one.
- **AtomKit.** The shared toolbox: theme lookups, spacing and tone tokens, accessibility and verification modifiers, image loading and layout helpers.
- **Theme tokens.** `AlmadarTheme.kt` parses the kernel's theme JSON into Compose values and hands them down through composition locals.
- **Verification ids.** Stable test tags such as `action-<event>` and `pattern-<name>` that let a verifier find a node by the event it sends.

## How the code is organised

| Path | What it holds |
|---|---|
| [`CorePatternRegistry.kt`](CorePatternRegistry.kt.md) | The pattern name to renderer table, over two hundred entries, and the wrapping `get` function. |
| [`RenderersCommon.kt`](RenderersCommon.kt.md) | JSON prop readers, test tag modifiers, `RenderChild` and `eventEnvelope`. |
| [`AtomKit.kt`](AtomKit.kt.md) | The shared toolbox every renderer calls. The largest helper file. |
| [`AlmadarTheme.kt`](AlmadarTheme.kt.md) | The theme token mirror, CSS value parsers and composition locals. Generated. |
| [`IconMap.kt`](IconMap.kt.md) | Web icon names to Material icons. Generated. |
| [`AlmadarEmoji.kt`](AlmadarEmoji.kt.md) | The emoji table for the picker. Generated. |
| [`AlmadarSizes.kt`](AlmadarSizes.kt.md) | Tailwind width scales as `Dp` constants. |
| [`AlmadarBreakpoints.kt`](AlmadarBreakpoints.kt.md) | The five width breakpoints, 640 to 1536. |
| [`VerificationIds.kt`](VerificationIds.kt.md) | Builders for the test and verification ids. |
| [atoms/](atoms/index.md) | 55 single controls and wrappers, such as [button](atoms/button.kt.md) and [stack](atoms/stack.kt.md). |
| [molecules/](molecules/index.md) | 133 grouped containers, such as [chart](molecules/chart.kt.md) and [modal](molecules/modal.kt.md). |
| [organisms/](organisms/index.md) | 24 list, form and slot renderers, such as [form](organisms/form.kt.md). |
| `templates/` | Five page frames: [auth layout](templates/auth_layout.kt.md), [counter template](templates/counter_template.kt.md), [dashboard layout](templates/dashboard_layout.kt.md), [game shell](templates/game_shell.kt.md) and [generic app template](templates/generic_app_template.kt.md). |
| `bridge/` | Kernel and canvas bridges and sign-in: [OrbitalKernelBridge](bridge/OrbitalKernelBridge.kt.md), [OrbitalGameBridge](bridge/OrbitalGameBridge.kt.md), [OrbitalGameCanvas](bridge/OrbitalGameCanvas.kt.md), [OrbitalAuth](bridge/OrbitalAuth.kt.md) and [OrbitalSignIn](bridge/OrbitalSignIn.kt.md). |

## Reading order

1. [`RenderersCommon.kt`](RenderersCommon.kt.md), for the prop readers, `RenderChild` and the event envelope that every renderer uses.
2. [`CorePatternRegistry.kt`](CorePatternRegistry.kt.md), to see how a pattern name finds its renderer and what the wrapper adds.
3. [`AtomKit.kt`](AtomKit.kt.md), for the helpers behind every renderer.
4. [atoms/index.md](atoms/index.md), then [molecules/index.md](molecules/index.md) and [organisms/index.md](organisms/index.md), to see the tiers from smallest to largest.
5. [`bridge/OrbitalKernelBridge.kt`](bridge/OrbitalKernelBridge.kt.md), to see how Kotlin reaches the kernel.
6. [`AlmadarTheme.kt`](AlmadarTheme.kt.md), to see how kernel theme tokens become Compose values.

## For contributors

**Renderers only draw.** A renderer reads its props, draws and calls `onEvent`. It does not fetch, filter or invent data. The kernel decides what the program does.

**Generated files stay generated.** `IconMap.kt` names the command `orb shell-renderers icon-map` as its source. `AlmadarTheme.kt` is generated by `almadar-sync native-theme`. `AlmadarEmoji.kt` is built from the emojilib data the web picker uses. Change the generator or its source data and regenerate.

**Adding a pattern.** Add one renderer function in the right tier folder and one entry in `CorePatternRegistry.kt`. Add the same pattern to the iOS twin so the two shells keep the same pattern list.

**Tests.** The crate's `tests/renderer_coverage.rs` loads the shipped renderer pack and checks that the theme and icon files ship and that every per-pattern source is a covered, non-placeholder renderer. The pack's own completeness gates run where it is generated, with pattern-sync, and `scripts/check-pack.mjs` checks the renderer pack.
