## What this file is for
Lines: 1-11
This file draws a layers panel organism for the iOS shell's SwiftUI renderers: a simple outline of a program's orbitals with their traits and pages beneath. The tier comment says organisms are List, Form or ScrollView fragments.

The only item is LayersPanelRenderer, a free function marked ViewBuilder that returns AnyView, a type-erased view. Its parameters are props, an optional modifier view that is not used, and onEvent, a closure marked escaping because buttons keep it after the function returns.

## Reading data and drawing the outline
Lines: 12-28
The function reads three inputs: the orbitals array from the schema prop through optional chaining with a default of an empty array, the selected id, and the name of the select event from the onSelect prop.

It returns a VStack. For each orbital, ForEach over the indices draws a ghost button labelled with the orbital name. The button uses the secondary variant when its name matches the selected id, and sends the select event with the name as the id payload. Beneath it, a nested ForEach draws each trait name in muted caption text, falling back from the name field to the ref field, and another draws each page path. The traits and pages arrays are read from the orbital dictionary again inside each loop, which is verbose but keeps the code free of extra state.

```mermaid
flowchart LR
A[schema] --> B[Orbital button]
B --> C[Trait captions]
B --> D[Page captions]
```

## How the rest of the crate uses it
Lines: 28-28
Like the flow canvas next to it, this renderer builds its view directly and shares the signature of every other renderer, so a registry defined elsewhere can call it by pattern name. Selecting an orbital only sends an event; the host that owns the selection updates selectedId on the next render.
