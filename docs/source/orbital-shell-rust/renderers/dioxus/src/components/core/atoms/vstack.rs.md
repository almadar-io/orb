## What this file is for
Lines: 1-39
This file renders the vstack pattern, a vertical stack, by reusing the general stack renderer. It sits in the core atoms folder of the Dioxus renderer crate. VStackRenderer is a unit struct with a NAME constant, and the DioxusPatternRenderer trait impl gives it pattern_name and render.

The render method uses let-else on props.as_object(). If the props are not an object, it returns an empty rsx block, otherwise it binds the fields. The fields are cloned so the original props stay untouched, and a direction key with the value vertical is inserted. Insert replaces any existing direction, so a caller cannot make a vstack horizontal.

Then it calls render on a fresh StackRenderer, defined in a sibling stack module, with the new object, no entity, and the same view and registry. Reuse by delegation means the layout rules live in one place and vstack is only a preset. The trait method is called on a value created inline, which works because the struct has no fields.

The registry, defined elsewhere, registers vstack under its own name, so specs can use it without writing direction.

```mermaid
flowchart LR
A[VStackRenderer] --> B[clone fields]
B --> C[set direction vertical]
C --> D[StackRenderer]
```
