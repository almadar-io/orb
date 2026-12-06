## What this file is for
Lines: 1-46

This file defines ProgressDots, a row of small dots that shows where a user is in a multi-step flow. The header calls it a pure UI molecule with no entity binding. It sits in the web renderer's molecules folder and uses the Box and HStack atoms and the pressableProps helper from the shared core.

DotState is a union of active, complete and pending. DotSize is small, medium and large. ProgressDotsProps extends A11yProps and has count, currentIndex, an optional getState resolver, an optional onDotClick callback, className and size. Making getState a function prop lets a caller color dots by any rule, not only position.

sizeMap and stateColors are Record tables keyed by those unions. The color table uses CSS variables with a hex fallback, such as var of color-success with a green default, which is the CSS way to give a variable a default.

```mermaid
stateDiagram-v2
[*] --> pending
pending --> active : index equals currentIndex
active --> complete : getState
```

## The component
Lines: 47-103

ProgressDots is a React.FC with a default size of md. It reads the translate function. defaultGetState is a useCallback that returns active for the current index and pending for every other index. The expression getState or defaultGetState uses the nullish operator, so a caller's resolver wins when given.

The body maps Array.from with a length object and a map callback, a standard way to build a list of N items. For each index it resolves the state, decides whether the dot is the active one, and picks a larger size for the active dot.

Each dot has an outer Box that is a larger hit area, with a minimum of 24 pixels when clickable, and an inner Box that draws the dot with width, height, color and a scale. pressableProps takes a click callback, or undefined, and returns the attributes that make a Box behave like a button, with keyboard support; its definition is elsewhere. aria-current is step on the active dot, and the aria-label shows a translated step of total text only when clicks are enabled, with numbers converted to strings.

The component has one named export and a displayName. Callers such as wizard flows are defined elsewhere; the translation key wizard.stepOf suggests wizards are the intended user.

```mermaid
flowchart LR
A[getState] --> C[resolveState]
B[defaultGetState] --> C
C --> D[stateColors]
C --> E[sizeMap]
```
