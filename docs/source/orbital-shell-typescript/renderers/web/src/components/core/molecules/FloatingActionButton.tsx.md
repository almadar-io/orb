## What this file is for
Lines: 1-25

FloatingActionButton is a React molecule in the web renderer of the TypeScript shell. It is a round button fixed to a corner of the screen, and it can expand into a vertical list of actions. The header explains that its props mirror the Button atom's action convention: a schema can declare a floating action button with an action name and an icon, and a click emits a UI event on the event bus.

The imports include EventKey, EventPayload and A11yProps from the core package, the Button, Box, stack and Typography primitives, and the hooks for the event bus and translation.

## Types
Lines: 26-117

FloatingAction describes one entry in the expanded list: an id, a label, an icon, an optional onClick, an optional event key and a variant of five names. The icon type, IconInput, is defined elsewhere and covers a name or a component.

FloatingActionButtonProps extends A11yProps. It has action, an EventKey, and actionPayload, an EventPayload with a doc tag payloadFor that links it to action. It also has an actions array, an icon, onClick, a variant, a label, a position and a className. The position type is a union of six literal strings followed by plain string, with a comment that says generated code may pass other strings. The union with string widens the type, so the literals serve as documentation and editor hints only. The tag accessibleName on the interface says the label becomes the accessible name.

## State and the single action
Lines: 118-191

The component destructures props, with position defaulting to bottom-right, and reads the event bus and translation. resolvedAction is built only when an icon is given. It is an object with an onClick that first emits UI followed by the action name with the payload, or an empty object, and then calls the direct onClick. The comment says this is the same order the Button uses. The type of resolvedAction is written inline as an object type or undefined.

The expanded flag and a ref to the container come from useState and useRef. A useEffect adds a mousedown listener on the document while the menu is open and has more than one action, and closes the menu when the click lands outside the ref. Its cleanup returns a function that removes the listener, which stops leaks. The cast of the event target to Node is needed because the DOM types it as EventTarget.

positionClasses is a Record of position names to Tailwind classes, and the lookup may give undefined for an unknown string.

In the single action case the component returns a fixed Box with one round Button. The label is also written as a screen reader only span, and the aria-label uses a caller value, the label, or a translated fallback.

```mermaid
stateDiagram-v2
Collapsed --> Expanded : main click
Expanded --> Collapsed : main click
Expanded --> Collapsed : outside click
Expanded --> Collapsed : action chosen
```

## Multiple actions
Lines: 192-284

When the actions array is not empty, handleMainClick either runs the only action directly or toggles the expanded flag. The container is a fixed flex column, and left positions switch the alignment with the includes string method.

While expanded and with more than one action, a VStack lists the actions. Each row is an HStack with a staggered transition delay of fifty milliseconds times the index, and its label is a small text chip that sits on the side away from the screen edge, decided by whether the position contains right or left. Each action Button closes the menu, emits UI followed by its event with its id, and calls its own onClick. The main Button switches between a plus and an x icon, flips between primary and secondary, and sets aria-expanded.

If neither a single action nor an actions list exists, the component returns null. The style opacity and transform inside the expanded block always get the open values, because the block only renders when expanded, so the transition effect depends on mount timing.

Pages use this button for create actions. Which program handles the emitted events is defined elsewhere.

```mermaid
flowchart LR
A[Props] --> B[Single action]
A --> C[Action list]
C --> D[Expanded rows]
B --> E[Event bus]
D --> E
```
