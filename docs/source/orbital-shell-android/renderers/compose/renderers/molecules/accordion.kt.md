## What this file is for
Lines: 1-26

This file draws the accordion pattern on Android. It sits in the molecules folder of the Compose renderers, whose header comment calls the tier a grouped container styled by tokens only. A renderer here is a composable function that receives the pattern's props as a JsonElement, a Modifier and an onEvent callback, and paints from them. It decides nothing about behavior beyond what the props say.

AccordionRenderer is annotated Composable, which marks a function that can emit UI and be re-run when the state it reads changes. The imports use wildcards for layout, lazy lists, Material 3 and the serialization JSON types. The helper names props.array, props.string and props.bool are extension functions defined elsewhere in the package.

## Ids, initial state and control
Lines: 27-45

The function reads the theme palette from LocalAlmadarTheme, a composition local, and turns the items array into a list of JSON objects with mapNotNull and a safe cast. It builds an id for each item with mapIndexed: the declared id, or one made from the lowercased header text and the index. Because the id is derived from text only when none is declared, the result is deterministic.

The initially open set comes from defaultOpenItems, then from defaultOpen indices, then from per-item defaultOpen flags, each tried only when the previous is empty. The internal state is a mutableStateOf inside remember, read through the by delegate. If the props carry an openItems array, the accordion is controlled and that set wins; otherwise the internal set is used. This is the common controlled versus uncontrolled split.

```mermaid
flowchart LR
A[openItems prop] --> D[open set]
B[defaultOpenItems] --> C[internal state]
C --> D
D --> E[rows drawn]
```

## Drawing the rows
Lines: 46-76

A Column fills the width and carries an accessibility label. For each item, a divider is drawn after the first, and a Row acts as the header. Its Modifier chain reads in order: fill width, background (muted when open), clickable with a Button role, an action tag, a dimmed alpha when disabled, a selected semantic, and padding. A Modifier chain is an immutable list of decorations applied in order, so order matters.

The click handler computes the next open set: close the item if open, add it when multiple is allowed, otherwise open only it. It writes the internal state only when uncontrolled, and when a toggleEvent name is set it calls onEvent with an envelope holding the item id and the new state. The header is drawn by AlmadarNode and a chevron glyph; the content is drawn only when open.

Other molecule renderers use the same helpers, and the pattern registry, defined elsewhere, maps the accordion pattern name to this function.

```mermaid
sequenceDiagram
User->>Row: tap header
Row->>Row: compute next open set
Row->>onEvent: toggleEvent with itemId
```
