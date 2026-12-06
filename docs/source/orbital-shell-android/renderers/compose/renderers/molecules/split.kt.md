## What this file is for
Lines: 1-27
This file defines SplitRenderer, a two part layout where the parts share the width by a ratio and stack vertically on small screens. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The ratio prop, defaulting to 1:1, is split on the colon and each piece converted with toFloatOrNull inside mapNotNull, which drops invalid pieces. first and second use getOrElse with a default lambda, so a missing piece counts as 1. The function also reads a reverse flag and a gap token. Two when expressions turn the stackBreakpoint string into a breakpoint constant, and the align string into a vertical Alignment. The children come from children(), a helper defined elsewhere.

```mermaid
flowchart LR
A[ratio] --> B[first and second]
C[stackBreakpoint] --> D[breakpoint]
```

## Loading, error and layout
Lines: 28-53
A chain draws a card skeleton while loading, an error text on error, and otherwise the layout. AlmadarBoxWithConstraints provides the available width. When stackOnMobile is true, by default, and the width is under the breakpoint, the children are drawn in a Column at full width, reversed if requested. Comparing two Dp values with the less than operator works because Dp implements Comparable.

On wide screens a Row draws both children. With the default align value stretch the Row gets IntrinsicSize.Min height, built with let, which transforms a modifier only when the condition holds, and each child fills the height. The ordered list pairs each weight with its child, swapped when reversed, using the to function to make a Pair. forEach destructures each pair, skips a null child, and gives the child its weight with Modifier.weight, so a ratio of 2:1 gives two thirds of the width to the first.

```mermaid
stateDiagram-v2
[*] --> Wide
Wide --> Stacked : width under breakpoint
Stacked --> Wide : width over breakpoint
```

The renderer registry of the shell maps the split pattern to this function.
