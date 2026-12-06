## What this file is for
Lines: 1-34
This file defines ActionPalette, a molecule for the Sequencer tier of the learning games. According to its header it is a grid of draggable ActionTile components from which kids pick actions to build a sequence. It lives in the molecules folder, so it composes atoms rather than drawing primitives itself.

It imports layout pieces HStack, VStack and Typography from the core folder, SlotItemData as a type from the sibling TraitSlot file, and the ActionTile component. ActionPaletteProps extends the aria attributes minus A11yProps, plus A11yProps. Fields are actions, usedActionIds, allowDuplicates, categoryColors as a Record from category to a background and border pair, size, label and className.

```mermaid
flowchart LR
A[ActionPalette] --> B[ActionTile]
C[SlotItemData] --> A
D[VStack] --> A
E[HStack] --> A
```

## The component
Lines: 36-66
The function has defaults: no used ids, duplicates allowed and size md. It returns React.JSX.Element. A VStack carries the container style and the passthrough props, then a Typography holds the label, or a translated default key sequencer.actions. An HStack with a wrap class lays the tiles out.

The list is made by mapping over actions, with a guard that treats a missing list as empty using the nullish operator. Each ActionTile gets a key from the action id, the action, the size, the colour map and a disabled flag. The flag is true only when duplicates are not allowed and the id is already in the used list, tested with the array includes method.

The palette holds no state. Used ids come in from the outside, so a program decides what is used.

```mermaid
sequenceDiagram
Program->>ActionPalette: actions and usedActionIds
ActionPalette->>ActionTile: disabled flag per action
```

## How the crate uses it
Lines: 68-70
The file sets a displayName and a default export. ActionTile, defined in the next file of this folder, does the drag, and the SequenceBar and TraitSlot molecules, defined elsewhere, receive the dropped data.
