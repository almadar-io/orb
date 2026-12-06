## What this file is for
Lines: 1-27
This file defines StateJsonView, a molecule that shows a state machine's definition as an expandable code block, so a learner sees the declarative schema behind the visual graph. The header calls it dumb: it takes the machine as plain typed fields and the .lolo organism owns the entity, while the molecule renders and stringifies it.

It imports layout parts VStack, HStack, Box, Typography and Button from the core folder, plus useState from React. StateJsonTransition has from, to and an event string. Its comment says the event is deliberately not EventKey, since the text is only printed through JSON.stringify and this component has no event bus, so tagging it as an event list would police the player's invented vocabulary.

```mermaid
flowchart LR
A[StateJsonView] --> B[JSON stringify]
A --> C[useState expanded]
A --> D[Button]
```

## The props
Lines: 29-44
StateJsonViewProps extends the aria attributes minus A11yProps and A11yProps. It has name, initialState, states, transitions, label, defaultExpanded and className.

## The component
Lines: 46-90
The function defaults defaultExpanded to false and keeps the expanded flag in state, initialised from it. The jsonString is made with JSON.stringify on an object with the four fields, using empty arrays when states or transitions are missing, with a null replacer and an indent of two spaces. It is recomputed on each render, which is cheap for a small object.

The view is a VStack with a border. A header HStack shows the label, or a translated default, and a ghost Button toggling expanded with a text that changes between hide and show. Only when expanded does the body render, a horizontally scrolling Box with a caption styled in a monospace font and preserved whitespace. The file ends with a displayName and a default export.

```mermaid
stateDiagram-v2
[*] --> Collapsed
Collapsed --> Expanded : show button
Expanded --> Collapsed : hide button
```

## How the crate uses it
Lines: 88-90
It is used by organisms built in .lolo, defined elsewhere, for the state architect lesson, as the translation keys suggest. It has no events of its own.
