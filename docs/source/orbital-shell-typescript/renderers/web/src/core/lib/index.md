# core/lib

Small shared helpers for the core atoms and the components above them. Each file owns one job: merge class names, format values, resolve icons, decide what a link click does, keep the navigation stack, animate content changes, evaluate an expression at render time.

## Where it sits

```mermaid
flowchart LR
  lib[core/lib]
  atoms[core/atoms]
  prov[core/providers]
  lib --> atoms
  lib --> prov
```

Arrows point from a thing to the things that use it. Atoms call `cn`, `domPassthrough` and `iconFamily`. The navigation provider in [`core/providers`](../providers/NavStackContext.tsx.md) uses the pure rules in [`navStack.ts`](navStack.ts.md). The parent is [`core`](../index.md); the larger helper set for the whole renderer is [`src/lib`](../../lib/index.md).

## What it does, in plain terms

Most files are pure functions or constants. A few read a CSS custom property when needed (`iconFamily`, `motion-tokens`) so that the theme, not the code, decides. Others hold small pieces of shared state: `pendingDispatch` tracks which control is busy, `traitPresence` tracks which traits have rendered output.

Where a file serves the kernel, it follows the kernel's answer. `render-eval.ts` evaluates expressions on the kernel's single evaluator, and `traitPresence.ts` answers the question a visible tick in the language asks before it fires.

## Key concepts

- **`cn`.** Merges class names with clsx and a Tailwind merge.
- **`format.ts`.** The single owner of value formatting: dates, times, numbers, currency, percent and booleans, plus sorting rows.
- **Icon family.** Resolved from a CSS custom property named `icon-family`; lucide icons load on demand.
- **Nav stack.** Pure logic for one stack per orbital.
- **`pressable`.** Makes non-button surfaces (card, row, cell) behave as buttons, following the WAI-ARIA button pattern.
- **Band shapes.** CSS for the curved or wavy edge where one page band meets the next.
- **`INLINE_TEXT_ATTR`.** The `data-inline-text` marker a component puts on elements whose text can be edited in place.

## How the code is organised

| Kind | Files |
|---|---|
| Styling | [cn](cn.ts.md), [theme-scale](theme-scale.ts.md), [bandShapes](bandShapes.ts.md), [motion-tokens](motion-tokens.ts.md), [svgMotion](svgMotion.ts.md), [animate-changes](animate-changes.ts.md) |
| Icons and images | [iconFamily](iconFamily.tsx.md), [lucideIcons](lucideIcons.tsx.md), [lucide-dynamic-icon-imports.d.ts](lucide-dynamic-icon-imports.d.ts.md), [atlasSlice](atlasSlice.ts.md) |
| Props and accessibility | [domPassthrough](domPassthrough.ts.md), [pressable](pressable.ts.md), [inlineText](inlineText.ts.md) |
| Values | [format](format.ts.md), [render-eval](render-eval.ts.md) |
| Navigation and events | [navStack](navStack.ts.md), [followHref](followHref.ts.md), [pendingDispatch](pendingDispatch.ts.md), [traitPresence](traitPresence.ts.md) |

## Reading order

1. [`cn.ts`](cn.ts.md), the smallest and most used file.
2. [`domPassthrough.ts`](domPassthrough.ts.md), for how props reach the DOM.
3. [`format.ts`](format.ts.md), for value formatting.
4. [`iconFamily.tsx`](iconFamily.tsx.md), then [`lucideIcons.tsx`](lucideIcons.tsx.md), for icons.
5. [`navStack.ts`](navStack.ts.md), then [`followHref.ts`](followHref.ts.md), for navigation.
6. [`render-eval.ts`](render-eval.ts.md), for render-time evaluation.

## For contributors

**One owner each.** Formatting lives in `format.ts` and nowhere else. A second formatter in a component is a duplicate.

**The kernel decides.** `render-eval.ts` calls the kernel's evaluator. Do not add a second expression evaluator here.

**Theme tokens stay in CSS.** `theme-scale.ts` lists the custom scale keys the Tailwind preset adds, and `svgMotion.ts` names the classes whose keyframes live in the theme stylesheet. Add the CSS and the name together.

**Tests.** The `__tests__` folder here covers the helpers. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
