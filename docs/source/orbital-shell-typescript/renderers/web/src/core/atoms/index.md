# core/atoms

These are the smallest UI parts of the web renderer, about 50 components plus a family of SVG drawing atoms. They cover layout (Box, Stack, Center, Spacer), text (Typography, Label), form controls (Input, Select, Checkbox, Radio, Switch, Textarea, RangeSlider), feedback (Badge, Spinner, ProgressBar, StatusDot) and images and icons.

## Where it sits

```mermaid
flowchart LR
  lib[core/lib]
  hooks[core/hooks]
  atoms[core/atoms]
  mol[components molecules]
  game[components game]
  lib --> atoms
  hooks --> atoms
  atoms --> mol
  atoms --> game
```

Arrows point from a thing to the things that use it. Atoms import helpers such as `cn`, `domPassthrough` and `iconFamily` from [`core/lib`](../lib/index.md), and hooks such as `useEventBus` and `useTranslate` from `core/hooks`. Molecules in [`components/core/molecules`](../../components/core/molecules/index.md) and the game atoms compose them. The parent is [`core`](../index.md).

## What it does, in plain terms

An atom is one component that draws one thing. Several own raw HTML so that higher tiers do not: `Aside` wraps the native `aside` element and `Dialog` wraps the native `dialog` element. `Box` is the general layout primitive, a styled div using design tokens. `Stack` lines children up with a gap and also exports `VStack` and `HStack`.

Interactive atoms emit declared events through the event bus. Form atoms such as `Input`, `Select` and `Textarea` keep a local draft of a value that a program echoes back, through `useFieldDraft`. The `svg/` folder holds 12 decorative drawing atoms that share a motion vocabulary from `lib/svgMotion`.

## Key concepts

- **Box.** A styled div with consistent spacing, background, border and shadow tokens.
- **Typography.** The text atom. It maps a variant name to an element and a theme-aware style, and many other atoms import it.
- **Presence.** The single mechanism for enter and exit animation. `Overlay` uses its `usePresence` hook.
- **Icon.** Renders from the active icon family. `GameIcon` draws an icon at a fixed pixel size from an image asset or the family.
- **Atlas image.** `AtlasImage` and `AtlasPanel` draw images packed into sprite sheets.
- **Layout-only atom.** `Spacer` carries a layout-only doc tag. `Center` and `Stack` are layout atoms too.
- **Event emit.** Interactive atoms take an event name as a prop and emit it with `useEventBus`. See [Switch](Switch.tsx.md) and [Checkbox](Checkbox.tsx.md).

## How the code is organised

| Kind | Files |
|---|---|
| Layout | [Box](Box.tsx.md), [Stack](Stack.tsx.md), [Center](Center.tsx.md), [Spacer](Spacer.tsx.md), [Divider](Divider.tsx.md), [Aside](Aside.tsx.md), [Overlay](Overlay.tsx.md) |
| Text | [Typography](Typography.tsx.md), [Label](Label.tsx.md), [TextHighlight](TextHighlight.tsx.md), [TypewriterText](TypewriterText.tsx.md), [SectionHeader](SectionHeader.tsx.md) |
| Form controls | [Input](Input.tsx.md), [Select](Select.tsx.md), [Textarea](Textarea.tsx.md), [Checkbox](Checkbox.tsx.md), [Radio](Radio.tsx.md), [Switch](Switch.tsx.md), [RangeSlider](RangeSlider.tsx.md), [Button](Button.tsx.md) |
| Status | [Badge](Badge.tsx.md), [Spinner](Spinner.tsx.md), [ProgressBar](ProgressBar.tsx.md), [StatusDot](StatusDot.tsx.md), [TrendIndicator](TrendIndicator.tsx.md), [Sparkline](Sparkline.tsx.md) |
| Media and icons | [Icon](Icon.tsx.md), [GameIcon](GameIcon.tsx.md), [Image](Image.tsx.md), [AtlasImage](AtlasImage.tsx.md), [Avatar](Avatar.tsx.md), [VideoEmbed](VideoEmbed.tsx.md), [SvgMark](SvgMark.tsx.md) |
| Motion and effects | [Presence](Presence.tsx.md), [AnimatedReveal](AnimatedReveal.tsx.md), [AnimatedGraphic](AnimatedGraphic.tsx.md), [FlipContainer](FlipContainer.tsx.md), [ConfettiEffect](ConfettiEffect.tsx.md), [fx.ts](fx.ts.md) |
| Calendar and patterns | [DayCell](DayCell.tsx.md), [TimeSlotCell](TimeSlotCell.tsx.md), [PatternTile](PatternTile.tsx.md), [FilterPill](FilterPill.tsx.md) |
| `svg/` | [SvgNode](svg/SvgNode.tsx.md), [SvgFlow](svg/SvgFlow.tsx.md), [SvgRing](svg/SvgRing.tsx.md), [SvgMesh](svg/SvgMesh.tsx.md) and eight more, with a [barrel](svg/index.ts.md). |
| Shared | [types.ts](types.ts.md), prop shapes that many atoms and molecules share. |

## Reading order

1. [`Box.tsx`](Box.tsx.md), the base layout primitive.
2. [`Stack.tsx`](Stack.tsx.md) and [`Typography.tsx`](Typography.tsx.md), the two most imported atoms.
3. [`Button.tsx`](Button.tsx.md), then [`Input.tsx`](Input.tsx.md), for interactive atoms.
4. [`Presence.tsx`](Presence.tsx.md), for enter and exit animation.
5. [`fx.ts`](fx.ts.md), for the shared effects contract.

## For contributors

**Atoms own raw HTML.** `Aside` and `Dialog` say so in their headers: they own the native element so molecules do not touch it.

**Reuse the shared mechanisms.** Animation goes through `Presence`, class merging through `cn`, events through `useEventBus`, text through `Typography`.

**Props are accessible by default.** Atoms extend `A11yProps` and filter extra props with `domPassthrough` before passing them to the DOM.

**Tests.** The `__tests__` folder here covers the atoms. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
