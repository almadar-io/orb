## What this file is for
Lines: 1-15
This file lists the custom scale keys that the tailwind preset adds on top of Tailwind's stock scales. The preset is a separate CommonJS file defined elsewhere. The cn helper registers these keys with tailwind-merge so a caller's class replaces a component's default of the same group. A test named in the header fails when the preset gains a key missing here, which keeps the two lists in step.

THEME_SCALE_KEYS is one exported object, declared with as const. That makes the object deeply readonly and gives each array a tuple type of string literals. The groups are height, minHeight, width, fontSize, borderRadius, boxShadow and spacing. Examples are button and input sizes such as button-md, row heights such as row-compact, display font sizes, container and pill radii, elevation shadows and card or dialog spacing. Because the arrays are readonly, the consumer copies them with a spread before handing them to the library.

```mermaid
flowchart LR
A[THEME_SCALE_KEYS] --> B[cn]
C[tailwind preset] -->|mirrored by| A
```

Only the cn module reads this object.
