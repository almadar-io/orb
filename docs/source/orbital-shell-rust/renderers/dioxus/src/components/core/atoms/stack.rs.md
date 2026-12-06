## What this file is for
Lines: 1-23
This file renders the stack pattern, the basic flex layout container that arranges children in a row or a column with a gap, alignment and justification. The hstack and vstack renderers in sibling files call this one with the direction fixed. StackRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name.

## Choosing flex classes
Lines: 24-80
render reads the direction, gap, align, justify, reverse and responsive props. The direction class is a match on a tuple of three values: the direction string, and two booleans. Tuple patterns let one match express a table of combinations, with literal strings and booleans, and the underscore as a wildcard in a slot. The first four arms cover horizontal with each reverse and responsive combination, such as flex-col on small screens and flex-row from the medium breakpoint when responsive. The last two arms cover vertical, with and without reverse.

Three more matches map gap, align and justify words to classes, each with a default arm. The wrap and flex props add flex-wrap and flex-1 through if expressions. All pieces are joined with format.

## Style, action and children
Lines: 81-99
The class is merged with the className prop, and the style comes from style_with_props with a base of height auto. The action name and payload are read, the payload defaulting to an empty object. The event sink is copied from the view and the children come from child_patterns.

The rsx macro writes a div with the class and style, a click closure that sends the action with the payload when an action exists, the shared root attributes and each child rendered through view.render_child. So a stack can also work as a clickable region.

```mermaid
flowchart LR
A[props] --> B[direction class]
A --> C[gap align justify]
B --> D[div]
C --> D
D --> E[children]
```

## How the crate uses this file
Lines: 100-100
The registry, defined elsewhere, registers StackRenderer under stack. The hstack file calls its render method directly with a horizontal direction, and other layout atoms follow the same pattern of reading props, building classes and rendering children.
