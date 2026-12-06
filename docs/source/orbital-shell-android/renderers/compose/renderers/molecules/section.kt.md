## What this file is for
Lines: 1-33
This file defines SectionRenderer, a titled content block with an optional description, header action, divider and padding. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads the title, description and variant, and turns the padding prop into a spacing token with a when expression whose branches are none, sm, lg, xl and a default. The optional action node is read as a JSON element without forcing its type. Every value comes through a helper such as props.string, defined elsewhere, so a missing prop gives a default instead of an error.

```mermaid
flowchart LR
A[padding prop] --> B[space token]
C[variant prop] --> D[surface Modifier]
```

## Surface variants
Lines: 34-43
A second when picks a Modifier value for the variant. A card gets a background and a border with the same medium shape, bordered gets only the border, filled gets a muted background, and anything else is the plain Modifier, which does nothing. A Modifier is an immutable chain, so these values can be built separately and added later with then. The Column applies the incoming modifier, full width, the chosen surface, the padding and a label.

## Header, loading and content
Lines: 44-66
The header Row appears only when there is a title, a description or an action. The left Column holds the title and the muted description, and the right side is chosen with a when over the type of the action node: an object is drawn through RenderChild, an array is drawn as a Row of children, and anything else, including null, is Unit, meaning nothing. A divider follows if the divider prop is true.

The body is a three way chain: a text skeleton while loading, an error text on error, or the child nodes drawn through RenderChild at full width.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error set
Loading --> Content : default
```

The renderer registry of the shell maps the section pattern to this function.
