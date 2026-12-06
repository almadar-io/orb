# components/avl/atoms

These are the smallest AVL pieces: one SVG mark for each concept in the Almadar Visual Language. Each atom draws a single idea, such as an entity, a guard or an operator, and has no behavior of its own.

## Where it sits

```mermaid
flowchart LR
  theme[lib/avl-theme]
  atoms[avl/atoms]
  mol[avl/molecules]
  org[avl/organisms]
  theme --> atoms
  atoms --> mol
  mol --> org
```

Arrows point from a thing to the things that use it. The shared drawing contract, colors and categories come from `lib/avl-theme` (see [`avl-theme.ts`](../../../lib/avl-theme.ts.md)). The atoms are composed into pictures by [`molecules/`](../molecules/index.md). The parent is [`components/avl`](../index.md). Molecules such as `AvlStateMachine` import several atoms at once.

## What it does, in plain terms

Every atom is a small React component that returns SVG elements. Most return a `g` group, so a parent `svg` must hold them. They take positions and a label as props and read their colors from the theme tokens, not from fixed values.

The barrel [`index.ts`](index.ts.md) groups the 18 components in four tiers.

## Key concepts

- **Structural tier.** AvlOrbital, AvlEntity, AvlTrait, AvlPage and AvlApplication. The orbital is a circle, the entity a nucleus with spokes, the trait a dashed ring.
- **Behavioral tier.** AvlState, AvlTransition, AvlEvent, AvlGuard and AvlEffect. A guard is a diamond, an event a lightning bolt, a state a pill.
- **Data tier.** AvlField, AvlFieldType, AvlBinding and AvlPersistence.
- **Expression tier.** AvlOperator, AvlSExpr, AvlLiteral and AvlBindingRef, the parts of an expression tree.
- **AvlBaseProps.** The shared props contract from `lib/avl-theme` that atoms extend.
- **Category colors.** Tables such as `STATE_COLORS`, `EFFECT_CATEGORY_COLORS` and `OPERATOR_CATEGORY_COLORS`, exported through the barrel.

## How the code is organised

| Tier | Files |
|---|---|
| Structural | [AvlOrbital](AvlOrbital.tsx.md), [AvlEntity](AvlEntity.tsx.md), [AvlTrait](AvlTrait.tsx.md), [AvlPage](AvlPage.tsx.md), [AvlApplication](AvlApplication.tsx.md) |
| Behavioral | [AvlState](AvlState.tsx.md), [AvlTransition](AvlTransition.tsx.md), [AvlEvent](AvlEvent.tsx.md), [AvlGuard](AvlGuard.tsx.md), [AvlEffect](AvlEffect.tsx.md) |
| Data | [AvlField](AvlField.tsx.md), [AvlFieldType](AvlFieldType.tsx.md), [AvlBinding](AvlBinding.tsx.md), [AvlPersistence](AvlPersistence.tsx.md) |
| Expression | [AvlOperator](AvlOperator.tsx.md), [AvlSExpr](AvlSExpr.tsx.md), [AvlLiteral](AvlLiteral.tsx.md), [AvlBindingRef](AvlBindingRef.tsx.md) |
| Barrel | [index.ts](index.ts.md) re-exports all of the above with their props types and the theme tables. |

## Reading order

1. [`index.ts`](index.ts.md), for the four tiers in one place.
2. [`AvlEntity.tsx`](AvlEntity.tsx.md), a typical structural mark.
3. [`AvlState.tsx`](AvlState.tsx.md) and [`AvlTransition.tsx`](AvlTransition.tsx.md), the state machine parts.
4. [`AvlGuard.tsx`](AvlGuard.tsx.md) and [`AvlOperator.tsx`](AvlOperator.tsx.md), for how conditions are drawn.
5. [`../molecules/index.md`](../molecules/index.md), to see them combined.

## For contributors

**Colors from the theme.** Read colors and strokes through `lib/avl-theme`. A literal color in an atom breaks the rule that every AVL color is a theme token.

**One concept per atom.** A new AVL concept gets its own file, a props type that extends `AvlBaseProps`, and a line in the right tier of `index.ts`.

**Atoms are not patterns.** They are not listed in [`../patterns.ts`](../patterns.ts.md). Programs reach them through molecules such as `AvlGlyph`.

**Tests.** The `__tests__` folder next to the atoms covers them. Rebuild the package before something else reads it.
