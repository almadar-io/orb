## What this file is for
Lines: 1-19
This small file is a generated Dioxus renderer for the flow-canvas pattern. Its header says it was produced by a pattern-sync generator from a native template, so edits belong in the template and the generator is run again. It sits among the organisms of the Dioxus renderer in the Rust shell.

The imports bring in merge_class_name, the Dioxus prelude, Value and the helper and recurse modules from orbital_core, the renderer trait and view, and the registry. Glob imports with an asterisk bring in every public item of a module, which is why some of these are not used by name. FlowCanvasRenderer is a unit struct, and an inherent impl gives it an associated constant NAME set to flow-canvas.

```mermaid
flowchart LR
A[FlowCanvasRenderer] --> B[NAME]
A --> C[render]
C --> D[merge_class_name]
```

## Rendering the program summary
Lines: 21-35
The trait impl returns NAME from pattern_name. The render method ignores the view and the registry, shown by the leading underscores. It builds a merged class name from a base class and the props, then digs into props through a chain of as_object, get and and_then calls to reach schema, then orbitals, then an array. Each and_then returns an Option, so a missing step collapses the chain to None, and unwrap_or_default then gives an empty vector.

One long rsx line then makes a div. It shows the text No program when there are no orbitals. For each orbital it reads the name, the entity name, and a count line of traits and pages using get_array lengths, and shows them in small divs. The rsx macro allows for loops and if conditions directly in the markup. The crate registry mounts this renderer wherever a program is previewed as a flow canvas.

```mermaid
flowchart LR
A[props] --> B[schema]
B --> C[orbitals]
C --> D[name and counts]
```
