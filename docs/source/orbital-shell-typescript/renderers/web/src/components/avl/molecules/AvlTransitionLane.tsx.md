## What this file is for
Lines: 1-25

This file defines AvlTransitionLane, an SVG group that draws one transition as a horizontal band with up to three rows: the event name, an optional guard and a strip of effect icons. It sits in the avl molecules folder of the web renderer. It imports React, the AvlEffect atom and CONNECTION_COLORS from the theme.

AvlTransitionLaneEffect is an interface with one field, type, declared as string or string, a union that repeats the same type and so is the same as plain string. AvlTransitionLaneProps has the event, an optional guard text, the effects, a width, optional x and y, isBackward and isSelfLoop flags, a color and an optional click callback. MAX_VISIBLE_EFFECTS is six.

## Row geometry and style
Lines: 26-54

The component is a React.FC with defaults for position, flags and color. Row height is 22 and padding is 8. The code computes the y of each row: the event row at the padding, the guard row one row below if a guard exists, and the effects row after the last present row. The expression for effectsRow repeats the guard test, and the total height adds one more row only if there are effects. These sums make the band grow to fit what it shows.

The connection style comes from nested ternaries: self loop, backward or forward, each a style object from CONNECTION_COLORS. visibleEffects takes the first six with slice, and overflow is the count of the rest, which can be zero or negative.

```mermaid
flowchart LR
A[Event row] --> B[Guard row]
B --> C[Effects row]
D[isSelfLoop] --> E[connStyle]
F[isBackward] --> E
```

## The drawing
Lines: 55-155

The outer g element is translated to x and y, shows a pointer cursor and gets the click handler and a button role only when a callback exists. A rounded background rect is tinted from the connection style, with a dash from the style unless it equals the string none, in which case the value is undefined and no dash is applied. The event name is drawn in bold with a small lightning bolt character at its left. If a guard exists, a small diamond polygon is drawn from four points, with the guard text beside it. If effects exist, an AvlEffect with a background is drawn for each visible one, spaced by index, and a plus count text appears when overflow is above zero. The last line sets displayName.

## How the crate uses it
Lines: 154-154

The file exports the effect type, the props and the component. Which diagram stacks these lanes is defined elsewhere.
