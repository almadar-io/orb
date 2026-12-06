## What this file is for
Lines: 1-14
This file renders the sequence bar molecule, a horizontal row of numbered slots joined by arrows, used for ordered puzzles where items are dropped into slots. It sits in the iOS shell's SwiftUI renderers in the molecules tier.

SequenceBarMoleculeView is a struct conforming to View with props, onEvent and the theme. The private named function takes an event key and a callback key and returns the declared event name or, when empty, the callback name, so both spellings of a prop are accepted.

## One slot
Lines: 16-47
The slot function builds one TraitSlotRenderer, defined elsewhere. It reads the slots array and picks the item at the index only if it exists and is a dictionary, giving an optional. It reads the playing flag, the feedback string for the index with a bounds check using indices.contains, and the drop and remove event names.

A mutable dictionary of values sets the slot number, size, locked flag, selected flag when currentStep equals the index, a draggable flag that is true only when not playing and an item exists, the feedback, and the drop and remove events. The remove event is empty when the slot has no item. If an item exists it is added as equippedItem, and category colors are added when present.

The onEvent closure ignores everything while playing, using guard. It forwards a drop event with the slot number and item id, and a remove event with the slot number.

```mermaid
flowchart LR
A[slots array] --> B[Item or nil]
B --> C[Slot values]
C --> D[TraitSlotRenderer]
D --> E[Drop or remove event]
```

## The bar
Lines: 49-64
The body reads the current step and builds a horizontal ScrollView with an HStack. A ForEach runs over zero up to maxSlots, floored at zero. Before every slot after the first it draws an arrow, a Unicode right arrow written with an escape, colored primary when the index has been reached by the current step and muted otherwise. Each slot is drawn by the slot function. The row is grouped for accessibility.

```mermaid
stateDiagram-v2
[*] --> Editing
Editing --> Playing : playing true
Playing --> Editing : playing false
```

## The public renderer
Lines: 66-73
SequenceBarRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The registry defined elsewhere in the shell calls it.
