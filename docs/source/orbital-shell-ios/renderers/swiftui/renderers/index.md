# renderers/swiftui/renderers

This folder is the SwiftUI renderer library of the iOS shell. It holds one Swift view or function for each UI pattern, a lookup table that finds the right one from a pattern name, and the shared theme, icon and helper files they use. A generated iOS app copies this folder in and uses it to draw whatever UI tree the kernel sends.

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

Arrows point from a thing to the things that use it. The shared helper files feed the renderers, the renderers are registered in `CorePatternRegistry`, and `RenderChild` in `RenderersCommon` calls the registry to draw each child node. The folder lives under `renderers/swiftui/` in [orbital-shell-ios](../../../index.md). Its Kotlin twin is [orbital-shell-android renderers](../../../../orbital-shell-android/renderers/compose/renderers/index.md), which has the same tiers and the same file names. The tier folders have their own indexes: [atoms](atoms/index.md), [molecules](molecules/index.md) and [organisms](organisms/index.md). The `templates/` and `bridge/` folders have no index of their own and are described below.

## What it does, in plain terms

The kernel does not send Swift code. It sends a tree of nodes, and each node has a `type` such as `button` or `data-grid`. Props arrive as `AnyCodable` values, the Swift type for JSON of unknown shape, defined in [`core/AnyCodable.swift`](../../../core/AnyCodable.swift.md). `RenderChild` reads the node's type, asks `CorePatternRegistry` for the matching renderer and calls it with the node's props, an optional modifier and an `onEvent` closure.

Most renderers are a SwiftUI `View` struct, named like `ButtonAtomView` or `ModalMoleculeView`, and a small function such as `ButtonRenderer` that builds it. The view reads its props with the typed readers that `RenderersCommon` adds to `AnyCodable`, takes colours, spacing and type from the theme in the SwiftUI environment through `AtomKit`, and reports user actions by calling `onEvent` with an envelope built by `eventEnvelope`. An unknown pattern name shows a fallback view instead of failing.

The registry also wraps every renderer. `AlmadarClassGate` hides a node that its `className` marks as hidden at the current width, `verificationContainer` tags it with an accessibility id from `VerificationIds`, and `AlmadarNodeEnter` applies its declared enter animation.

## Key concepts

- **Pattern renderer.** A SwiftUI view, usually built by a function with the arguments props, modifier and `onEvent`. There is one per pattern.
- **Tier.** The folder a renderer sits in. The header comments give them as atoms (a single SwiftUI control), molecules (a grouped container styled by tokens only), organisms (a List, Form or ScrollView fragment) and templates (content only).
- **CorePatternRegistry.** A struct used only for its static members. Its private dictionary maps kebab-case pattern names to renderers, and `renderer(for:)` wraps the result. Several names can share one renderer, as the canvas names do.
- **Event envelope.** The one shape every renderer sends to `onEvent`: a `sourceTrait` copied from the props, plus an `actionPayload` only when there is one.
- **AtomKit.** An enum used as a namespace for static helpers: theme lookups, prop readers, fonts, spacing and tones, plus environment keys and two custom layouts.
- **Theme tokens.** `AlmadarTheme.swift` decodes the kernel's theme JSON into Swift values and parses the CSS strings inside it. A value that cannot be parsed is logged before the fallback is used.
- **Verification ids.** Accessibility identifiers such as `action-<event>` and `pattern-<name>` that let a verifier find a node by the event it sends.

## How the code is organised

| Path | What it holds |
|---|---|
| [`CorePatternRegistry.swift`](CorePatternRegistry.swift.md) | The pattern name to renderer dictionary and the wrapping `renderer(for:)` function. |
| [`RenderersCommon.swift`](RenderersCommon.swift.md) | Typed readers on `AnyCodable`, accessibility id modifiers, `eventEnvelope` and `RenderChild`. |
| [`AtomKit.swift`](AtomKit.swift.md) | The shared toolbox every renderer calls. |
| [`AlmadarTheme.swift`](AlmadarTheme.swift.md) | The theme token mirror, CSS value parsers and theme values. Generated. |
| [`IconMap.swift`](IconMap.swift.md) | Web icon names to SF Symbols names. Generated. |
| [`AlmadarEmoji.swift`](AlmadarEmoji.swift.md) | The emoji table for the picker. Generated. |
| [`AlmadarSizes.swift`](AlmadarSizes.swift.md) | Tailwind width scales as `CGFloat` constants. |
| [`AlmadarBreakpoints.swift`](AlmadarBreakpoints.swift.md) | The five width breakpoints, 640 to 1536. |
| [`VerificationIds.swift`](VerificationIds.swift.md) | Builders for the accessibility identifiers. |
| [atoms/](atoms/index.md) | 55 single controls and wrappers, such as [button](atoms/button.swift.md) and [stack](atoms/stack.swift.md). |
| [molecules/](molecules/index.md) | 133 grouped containers, such as [chart](molecules/chart.swift.md) and [modal](molecules/modal.swift.md). |
| [organisms/](organisms/index.md) | 24 list, form and slot renderers, such as [form](organisms/form.swift.md). |
| `templates/` | Five page frames: [auth layout](templates/auth_layout.swift.md), [counter template](templates/counter_template.swift.md), [dashboard layout](templates/dashboard_layout.swift.md), [game shell](templates/game_shell.swift.md) and [generic app template](templates/generic_app_template.swift.md). |
| `bridge/` | Kernel and canvas bridges and sign-in: [OrbitalKernelBridge](bridge/OrbitalKernelBridge.swift.md), [OrbitalGameBridge](bridge/OrbitalGameBridge.swift.md), [OrbitalAuth](bridge/OrbitalAuth.swift.md) and [OrbitalSignInView](bridge/OrbitalSignInView.swift.md). |

## Reading order

1. [`RenderersCommon.swift`](RenderersCommon.swift.md), for the prop readers, `RenderChild` and the event envelope that every renderer uses.
2. [`CorePatternRegistry.swift`](CorePatternRegistry.swift.md), to see how a pattern name finds its renderer and what the wrapper adds.
3. [`AtomKit.swift`](AtomKit.swift.md), for the helpers behind every renderer.
4. [atoms/index.md](atoms/index.md), then [molecules/index.md](molecules/index.md) and [organisms/index.md](organisms/index.md), to see the tiers from smallest to largest.
5. [`bridge/OrbitalKernelBridge.swift`](bridge/OrbitalKernelBridge.swift.md), to see how Swift reaches the kernel.
6. [`AlmadarTheme.swift`](AlmadarTheme.swift.md), to see how kernel theme tokens become Swift values.

## For contributors

**Renderers only draw.** A renderer reads its props, draws and calls `onEvent`. It does not fetch, filter or invent data. The kernel decides what the program does.

**Generated files stay generated.** `IconMap.swift` names the command `orb shell-renderers icon-map` as its source. `AlmadarTheme.swift` is generated by `almadar-sync` from `native-theme-map.ts`. `AlmadarEmoji.swift` is built from the emojilib data the web picker uses. Change the generator or its source data and regenerate.

**Adding a pattern.** Add one renderer in the right tier folder and one entry in `CorePatternRegistry.swift`. Add the same pattern to the Android twin so the two shells keep the same pattern list.

**Tests.** The crate's `tests/renderer_coverage.rs` loads the shipped renderer pack and checks that the theme and icon files ship and that every per-pattern source is a covered, non-placeholder renderer. `tests/slot_role_parity.rs` checks the emitted Swift slot classifier against orbital-core, and `scripts/check-pack.mjs` checks the renderer pack.
