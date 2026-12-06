## What this file is for
Lines: 1-17
This file renders the flex pattern for the Dioxus renderer: a flexbox container whose direction, wrapping, alignment, justification and gap come from props. It mirrors the web Flex molecule. FlexRenderer is a unit struct with an associated constant NAME. The imports include style_with_props from the crate's styles module and child_patterns from orbital_core.

## Helper functions
Lines: 19-36
mapped reads a string prop, with a default, and looks it up in a table given as a slice of pairs of string slices. iter, find and map walk the table, and unwrap_or_default gives an empty string for an unknown name. A table slice with tuple items is a light way to write a lookup without a HashMap.

flex_number reads a prop that can be a boolean or a number. The question mark operator on Option returns None early when the props are not an object or the key is absent. A match turns true into one, false into zero and numbers into their text, with a guard on the other arm using is_numeric.

```mermaid
flowchart LR
A[prop name] --> B[mapped table]
B --> C[class string]
D[grow or shrink] --> E[flex_number]
```

## Building the class and the style
Lines: 38-146
render builds five class strings with mapped: direction, wrap, align, justify and gap, each with a table of names and Tailwind classes. The display is inline-flex when the inline flag is set. The parts go into a fixed-size array of string slices, filtered to drop empty strings, copied with copied and collected into a Vec, then joined with a space. merge_class_name adds the className prop.

grow, shrink and basis become inline style pieces. A match on the basis handles numbers as pixels and strings as given. style_with_props merges these with a style prop, if any.

## Output and use
Lines: 147-152
The children come from child_patterns, which reads the children of the pattern, and each is drawn with view.render_child. The root div spreads shared_root_attrs from the registry module.

The registry registers FlexRenderer under flex. Other patterns, such as stacks, are variants of the same idea, and this file is the general form, with every layout choice declared in the program.

```mermaid
sequenceDiagram
participant R as Registry
participant F as FlexRenderer
participant V as view
R->>F: render props
F->>V: render_child for each child
V-->>F: Element
```
