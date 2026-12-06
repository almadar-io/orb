## What this file is for
Lines: 1-73
This file declares the Tailwind class vocabulary that a visual editor may write onto a pattern's className. The header says it is declared once: editors pick from it, and the tailwind preset safelists exactly it, so every class an editor writes is compiled into the builder and every generated app. Color and radius classes are backed by theme tokens, so an edit can target one element's class or the token every element uses. Spacing steps zero to twelve read theme variables and are not linear; the rest are rem steps.

It imports toPayloadValue, JsonValue, OrbitalDefinition and OrbitalSchema from core. The constants are arrays declared with as const, which makes them readonly tuples of literal types. Each has a matching type built with typeof and an indexed access, for example DesignColorToken is the union of the listed names. This is how one list gives both a runtime value and a compile-time union. The lists cover color tokens, the three color utilities bg, text and border, radius tokens, the spacing scale, the spacing utilities, sizing classes for hug and fill, layout classes for auto layout, and position classes. DESIGN_SPACING_STEP_PX is four.

## Class builders and spacing snap
Lines: 74-126
colorClass, radiusClass and spacingClass build class names with template strings, and their parameters are the token unions, so a wrong token is a compile error. SpacingStepPx is a function type for what a step renders at, with defaultSpacingStepPx multiplying by four. spacingTokenOf returns a template literal type, a string that must match the pattern of two dashes and space, plus a number, or null for steps that are plain rem.

snapToSpacingStep scans the scale for the step nearest a pixel value. On a tie, a token-backed step wins, then the smaller one, since the scan is in ascending order and only strictly better or token-backed ties replace the best. allDesignClasses builds the full safelist using flatMap and spreads.

```mermaid
flowchart LR
A[Token lists] --> B[class builders]
B --> C[allDesignClasses]
C --> D[Tailwind safelist]
```

## Sizing and spacing in classes
Lines: 127-245
A module Map turns step text back into a step, and stepOf reads a class such as w-4 into its step, ignoring variant-prefixed classes. DesignSizing is a discriminated union with a mode tag: fixed with a step, hug, or fill. sizingOf finds the first matching class on an axis and defaults to hug. withSizing filters the axis size classes and appends the new one, returning a new array. sizeLimitOf and withSizeLimit do the same for min and max classes.

DesignSpacing holds a gap and four sides. spacingOf resolves with precedence: side class over axis class over the all-sides class. withSpacing merges a Partial change and writes the smallest class set: one p class when all sides match, px and py when pairs match, else four classes.

## Layout and position
Lines: 246-420
DesignLayout holds direction, align, justify and wrap, with null where no class decides. firstOf is a generic function over a string-literal type T that finds a class like items-center and returns the matching value typed T. layoutOf reads the classes and withLayout replaces the base class for each changed part.

The position section models Figma constraints. DesignConstraint is a union of start, end, both, center and scale. offsetOf parses a spacing step or an arbitrary value such as a bracketed pixel or percent amount with a regular expression. centerOffsetOf parses a calc form. axisPositionOf picks the constraint from what it finds. axisClasses switches over the constraint and builds the classes; it has no default branch, since the switch covers the union and TypeScript checks it is exhaustive. withPosition removes every base position class and adds those the position needs, and withPositioningContext adds relative unless the element is already positioned.

```mermaid
stateDiagram-v2
[*] --> start
start --> both : end offset added
start --> end : start removed
start --> center : center classes
both --> scale : percent units
```

## Tokens and arbitrary classes
Lines: 421-520
DesignClassToken is a union tagged by group: colors, radii or spacing. Two ReadonlySets and two type predicates narrow a string to a token. tokenOfDesignClass strips any variant prefix by slicing after the last colon, and returns the token behind a class or null.

isArbitraryClass tests a class against a regular expression for a trailing bracket value. collectClasses recursively walks JSON looking for className strings and adds the arbitrary ones to a Set. classesOfPart converts a typed schema part to plain JSON with toPayloadValue, which the comment calls one boundary hop. A WeakMap keyed by orbital caches each orbital's result, so a garbage-collected orbital frees its entry. arbitraryClassesOf destructures the schema to leave out metadata and ledger, which are never render trees, and returns the sorted classes so a runtime can compile them on demand.

The builder's designer panels and the tailwind preset import this file; both are defined elsewhere.
