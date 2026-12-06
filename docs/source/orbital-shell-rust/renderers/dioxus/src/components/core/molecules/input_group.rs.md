## What this file is for
Lines: 1-21
This file renders the input-group pattern for the Dioxus renderer: an input with an optional addon on the left and on the right, such as a currency sign or a unit. InputGroupRenderer is a unit struct.

The helper addon draws one addon. If the value is a string, it builds a small typography spec with a ValueMap and renders it through the registry. If the value is an object with a type, it renders that spec as given, which lets a program put a button or an icon in the addon slot. Otherwise it returns an empty element. Returning early in each branch keeps the three cases flat.

## Splitting the props
Lines: 23-58
render reads the props as an object with a let-else that returns an empty element when props are not an object. The left and right addons are read with filter, which drops null and empty strings.

The input fields are a clone of the whole object. The code sets the type to input and removes the addon keys with shift_remove, which keeps the order of the other keys. The input class removes the rounded corner on the side where an addon sits, so the addon and the input look like one control.

```mermaid
flowchart LR
A[props] --> B[left addon]
A --> C[right addon]
A --> D[input fields]
```

## The markup and use
Lines: 59-66
The output is a flex row. The left addon is drawn in a bordered box, then the input in a flexible box, then the right addon. Each optional part uses if let inside rsx, so nothing is drawn when it is absent.

The registry module registers InputGroupRenderer under input-group. It builds on the input pattern, which draws the control, and on typography for text addons.

```mermaid
sequenceDiagram
participant R as Registry
participant G as InputGroupRenderer
participant I as input spec
R->>G: render props
G->>I: fields without addons
I-->>G: Element
```
