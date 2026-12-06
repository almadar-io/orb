## What this file is for
Lines: 1-14
This file renders the icon-button pattern for the Dioxus renderer. As the header comment explains, it is the web IconButton: a ghost button around an icon, wrapped in a tooltip. IconButtonRenderer is a unit struct with an associated constant NAME. The imports bring in array_value and pattern_spec from the renderer module.

## Copying props to the button
Lines: 16-74
render reads the label, icon, tooltip position and class name. It then copies the props into a Vec of key and value pairs, skipping a fixed list of keys. matches! with a long or-pattern of string literals tests whether the key is on that list, and continue skips to the next entry. The skipped keys are the ones this renderer handles itself or that belong to other patterns, such as type, children and the icon fields.

After the copy, it pushes the variant, which defaults to ghost, the size, which defaults to small, an aria-label from the label, and a class that makes the button square. The format! string is trimmed with trim and turned into an owned String.

```mermaid
flowchart LR
A[props] --> B[skip list]
B --> C[button fields]
C --> D[button spec]
```

## Icon, tooltip and use
Lines: 75-91
The icon is an icon spec with a small size, set as the only child of the button. The button spec is then wrapped in a tooltip spec with the label as its content and the position from the props. The registry renders the tooltip, which draws the button inside it.

The result is a renderer that adds no drawing code. It maps one declaration onto three existing patterns, a tooltip, a button and an icon. The registry module registers IconButtonRenderer under icon-button, and patterns such as toolbars use it for compact actions.

```mermaid
sequenceDiagram
participant R as Registry
participant I as IconButtonRenderer
participant T as tooltip spec
R->>I: render props
I->>T: button with icon child
T-->>R: Element
```
