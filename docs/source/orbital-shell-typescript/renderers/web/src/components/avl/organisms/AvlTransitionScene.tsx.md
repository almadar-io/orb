## What this file is for
Lines: 1-42

This file defines AvlTransitionScene, the version two scene for zoom level four. The header says a card layout replaces the older vertical waterfall and reads like a spec card: from to to, trigger, guard and effects. It returns SVG elements and sits in the avl organisms folder of the web renderer. The comment in AvlOrbitalsCosmicZoom says the 2D cosmic view no longer uses this SVG variant.

The imports are React, useTranslate, the AvlEffect atom, the types TransitionLevelData and ExprTreeNode from avl-schema-parser, and getStateRole and STATE_COLORS from the theme. AvlTransitionSceneProps has the data and an optional color. Constants fix the card geometry: center x of 300, width 440 and left offsets for the section headings and content, derived from each other.

Two helper functions come next. flattenEffect takes an expression tree node and returns its label as the type and the labels of its children as the arguments, using a loop and a nullish default for missing children. mapEffectType checks a label against a list of twelve valid effect names with includes and falls back to log for anything else. The valid list is typed as a string array so includes accepts any string.

## Sizing the card
Lines: 43-70

The component is a React.FC. It gets t and the locale from useTranslate. The from and to roles both come from getStateRole called without arguments, so both states use the same default role colors and the lookup in STATE_COLORS gives the fill and border colors. Booleans say whether a guard, effects and slots exist, and the effects are flattened with map.

The card height is the sum of fixed parts: a header, a trigger row, and optional guard, effects and slots sections whose heights depend on how many rows they have. The vertical position centers the card in a 400 tall view but never goes above 20.

## Card, header and trigger
Lines: 71-191

The root group draws a rounded outer rectangle, a lightly tinted header rectangle and a second rectangle that covers the header's bottom corners, as its comment says, which is a way to round only the top corners with an SVG rect. The from and to states are drawn as pill rectangles with centered names, with an arrow character between them, and a thin divider follows.

The trigger section is drawn by an immediately invoked arrow function inside JSX, which lets the code declare a local variable for the section's top. It shows the uppercase heading, using toLocaleUpperCase with the locale, the event name and a lightning bolt.

```mermaid
flowchart LR
A[TransitionLevelData] --> B[Header from and to]
A --> C[Trigger]
A --> D[Guard]
A --> E[Effects]
A --> F[Slots]
```

## Guard, effects and slots
Lines: 193-286

The guard section renders only when a guard exists and draws a small diamond polygon and the guard label. The effects section maps each flattened effect to a row at a computed y. It maps the effect name to a known type for the icon, with an AvlEffect atom, writes the name and then the arguments. The comment explains that arguments may be strings, numbers or whole pattern objects, and joining objects would print object Object, so non strings go through JSON.stringify, and the pieces are joined with a middle dot. The slots section draws a row with a faint background for each slot target, showing the slot name and pattern. Each uses an inline function that is called at once so it can compute its own top.

The last line sets displayName.

## How the crate uses it
Lines: 285-285

The file exports the props type and the component. Which callers use it is defined elsewhere.
