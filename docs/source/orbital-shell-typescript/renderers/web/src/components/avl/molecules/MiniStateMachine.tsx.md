## What this file is for
Lines: 1-35

This file defines MiniStateMachine, an inline simplified state machine used inside the ModuleCard. The header says it draws a compact left to right row of AvlState nodes joined by arrows, with AvlEffect icons below, and needs no ELK layout because it positions things with simple arithmetic. It sits in the avl molecules folder of the web renderer.

The imports are React, the AvlState and AvlEffect atoms, the TraitLevelData type, getStateRole from the theme, the annotation types, Box, useTranslate and cn from the renderer core, AvlExplain and the useEffectLines hook from AvlEffectChip. MiniStateMachineProps has the trait data, optional annotations and a className.

HitBox is a small interface for a rectangle. hitStyle takes a HitBox and returns a React.CSSProperties object that positions an element absolutely. HIT_CLASS holds shared class names: rounded, a help cursor and a focus ring.

## Hover targets for effects
Lines: 36-58

EffectHit is a small function component. It calls the useEffectLines hook to get explanation lines for an effect type, then returns an AvlExplain wrapping an invisible span with role img, a tab index and an aria label. The span is placed with hitStyle over the matching icon in the svg, so the svg can stay decorative while the page still gets focusable, hoverable targets. This is the reason for the overlay approach: svg children cannot easily carry tooltips.

The constants set sizes: node width 24, height 16, gap 8 and arrow width 16. The comments explain the others: the initial marker and the terminal border in AvlState extend outside the box by 24 and 4 pixels, and AvlEffect is centered on a point with a background circle of radius 1.2 times its size. EFFECT_R, EFFECT_GAP, ROW_GAP and EDGE complete the set.

## Layout arithmetic
Lines: 59-89

The component gets t from useTranslate and the states from the data. If there are no states it returns null, which React renders as nothing. It counts the transitions touching each state with a Record and two loops, takes the maximum with Math.max on the spread values and collects unique effect types in a Set, then takes at most six with Array.from and slice. Note that the loop variable t in the two loops shadows the translation function inside those loops only.

The code then computes positions. The state step is a node, a gap, an arrow and a gap. The right edge of the states, the top of the effects row, the center of the effect circles, the effect step, the right edge of the effects and finally the svg width and height are all sums of those constants. The width is the larger of the state row and effect row plus a margin, and the height depends on whether effects exist.

```mermaid
flowchart LR
A[states] --> B[stateStep]
C[effect list] --> D[effectStep]
B --> E[svgW]
D --> E
```

## Drawing and hit targets
Lines: 90-168

The outer Box is relatively positioned and sized to the svg. The svg is aria-hidden. Each state is an AvlState with an empty name, a role from getStateRole, and the initial and terminal flags with null turned into undefined. A line and a polygon arrowhead join it to the next state, drawn only when it is not the last one. Effect icons are AvlEffect atoms with background, placed in a row by index.

After the svg, a second map over the states creates focusable hit spans with an AvlExplain popover. The lines list the name and the initial and terminal marks, built with spread of conditional arrays and joined with a middle dot. Then an EffectHit per effect is placed over its icon. The last line sets displayName.

## How the crate uses it
Lines: 167-167

ModuleCard imports MiniStateMachine and renders it per trait, as its source shows. The molecules index also re-exports it.
