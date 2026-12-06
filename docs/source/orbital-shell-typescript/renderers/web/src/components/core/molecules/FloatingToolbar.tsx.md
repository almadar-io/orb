## What this file is for
Lines: 1-26

FloatingToolbar is a React molecule in the web renderer of the TypeScript shell. It is a horizontal strip of icon buttons that floats over the page, shaped like a pill, in the style of a design tool. The header says it is built from existing atoms, Button, ButtonGroup and Divider, with no new positioning system.

Its items follow the same declarative convention as FloatingActionButton. An action name passes to the Button atom, which emits a UI event itself, and an event name makes the toolbar emit UI followed by that name with the item id. The two are optional and independent.

## Item and position types
Lines: 27-86

FloatingToolbarItem lists an id, an icon, a label that is also the default aria-label, an optional event, an optional action, an optional actionPayload tagged with payloadFor, an active flag, a disabled flag and a testId. The long comment on testId explains why it exists: a consumer may need the same test id that the declarative action would stamp elsewhere, so shared test helpers keep working whichever chrome draws the button.

FloatingToolbarPosition is a union of six corner and center names. FloatingToolbarProps extends A11yProps with items, a position, children and a className. positionClasses is a Record keyed by the position union, which makes the compiler check that every position has classes.

```mermaid
classDiagram
FloatingToolbarProps --> FloatingToolbarItem : items
FloatingToolbarProps --> FloatingToolbarPosition : position
FloatingToolbarItem --> EventKey : event and action
```

## The component
Lines: 87-140

The component destructures its props and reads the event bus. It returns a fixed positioned Box, with a high z index, around a ButtonGroup that has rounded, blurred and shadowed pill styling.

Each item is mapped to a Button. The key is the item id. The variant is primary when the item is active and ghost otherwise. The action and payload pass straight to the Button, aria-pressed exposes the active state, and the test id uses the item value or a generated name. The onClick handler emits the optional event with an object holding the action id. A screen reader only span repeats the label.

After the items, any children are rendered, with a vertical Divider before them only when both children and items exist. The component sets displayName and has both a named export and a default export.

A page shell uses this toolbar for tool strips. FloatingActionButton, ButtonGroup and the Button atom's own action emission are defined elsewhere in the crate.

```mermaid
flowchart LR
A[Items] --> B[Button]
B -->|action| C[Button emits UI event]
B -->|event| D[Toolbar emits UI event]
```
