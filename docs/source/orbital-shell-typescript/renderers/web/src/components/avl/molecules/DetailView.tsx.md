## What this file is for
Lines: 1-23

This file defines DetailView, a transition specification card for the detail zoom band, from 2.5 times to 5 times zoom. The header says the card shows the from and to state nodes, the event trigger, the guard diamond and numbered effect icons. It sits in the avl molecules folder of the web renderer and reuses four atoms: AvlState, AvlEvent, AvlGuard and AvlEffect. It also imports getStateRole from the theme and the AvlNodeData type from the flow converter. DetailViewProps has one field, data.

## Picking the transition
Lines: 24-55

DetailView is a React.FC that gets t from useTranslate. It takes the first trait with optional chaining on an array index, then looks up its details by name, or undefined. If there are no details or no transitions, it returns a dashed message box with a translated text.

Otherwise it uses the first transition and finds its from and to states by name with find. To decide each state's role, it counts how many transitions touch every state: a Record starts each state at zero, and a loop adds one for the from and one for the to side, using the nullish operator for a missing key. The maximum is computed by spreading the counts into Math.max with a fallback of zero. getStateRole takes whether the state is initial or terminal, its count and the max, and returns a role. The values use the nullish operator to turn null into undefined. hasGuard checks the guard with the loose not equal, which is true for anything except null and undefined.

```mermaid
flowchart LR
A[traitDetails] --> B[First transition]
B --> C[Count per state]
C --> D[getStateRole]
D --> E[AvlState nodes]
```

## The card
Lines: 56-125

The card has a header with a small svg for the from state, an arrow drawn with a line and a polygon, and an svg for the to state. Each AvlState atom gets its role and flags. The body has a trigger block with an AvlEvent and the event name. If hasGuard is true, a guard block shows an AvlGuard and the guard text, which is the string itself or its JSON text. If effects exist, a numbered list shows each effect with an AvlEffect icon and its type. Atoms are SVG elements, so each is wrapped in a small svg. Labels come from translation keys. The last line sets displayName.

## How the crate uses it
Lines: 124-124

The file exports the props type and the component. The zoom view that picks it for the detail band is defined elsewhere.
