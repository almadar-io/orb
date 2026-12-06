## What this file is for
Lines: 1-26
This file renders the container pattern, a centered wrapper with a maximum width and horizontal padding. It sits in the core molecules folder of the Dioxus renderer crate. ContainerRenderer is a unit struct with a NAME constant, and the DioxusPatternRenderer impl gives it pattern_name and render. The imports include child_patterns from the recurse module of orbital_core.

## Size, padding and class
Lines: 27-57
The size is read from maxWidth, or from size, or defaults to lg, using or_else and unwrap_or_else to try each in order. A match on the string gives the max width class. The underscore arm handles lg and any unknown value. A second match gives the padding class from the padding prop, with a default of md. A third value, center, adds auto margins when the flag is true, which is the default.

The class is built with cn, which joins a slice of string fragments and the className prop. The fragments are all static strings except the last, which is an owned string passed by reference.

```mermaid
flowchart LR
A[size] --> B[max width class]
C[padding] --> D[padding class]
E[center] --> F[auto margins]
B --> G[class]
D --> G
F --> G
```

## Children
Lines: 58-65
child_patterns reads the children from the props and from the trait content in the view, returning each child spec with an optional source name. The rsx draws a div with the class and the shared root attributes, then loops over the children and draws each with view.render_child, which renders a child with the right trait source so events keep their origin.

The registry, defined elsewhere, picks this renderer for container specs. Pages and layouts use it as the standard width wrapper.

```mermaid
sequenceDiagram
participant R as ContainerRenderer
participant V as View
R->>V: child patterns
V-->>R: child specs
R->>V: render child
V-->>R: Elements
```
