## What this file is for
Lines: 1-22
This file renders the svg-shield pattern, a shield icon for diagrams that can be outlined, filled or filled with a check mark. It is one of the svg atoms that can be a full svg or a group inside a larger svg. SvgShieldRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name.

## Reading props and transform
Lines: 23-54
render reads the position, a size scale, a variant with a default of outline, a colour and an opacity. The shield shape is drawn in a fixed coordinate box of about thirty by thirty six units, so the code builds a transform string that translates the shape so its centre sits at the requested x and y, and scales it by the size. A fill is chosen by an if expression: the colour for the filled and check variants, none otherwise. Both branches give a string slice, with the colour borrowed through as_str. The asRoot flag, width, height and the shared attributes follow the pattern of the sibling svg atoms.

## The element
Lines: 55-67
The group carries the class, opacity and transform. It draws one path with the shield outline, written as cubic Bezier commands in the path data, with rounded joins. For the check variant, a second path draws a tick in a contrasting colour from a CSS variable, so the tick shows against the filled shield. When as_root is true, the group is wrapped in an svg with a view box, otherwise it is returned alone.

```mermaid
flowchart LR
A[variant] --> B[fill]
A --> C[check mark]
B --> D[shield path]
C --> D
```

The registry, defined elsewhere, registers this renderer under the name svg-shield.
