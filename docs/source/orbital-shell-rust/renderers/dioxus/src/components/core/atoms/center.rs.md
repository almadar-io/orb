## What this file is for
Lines: 1-23
This file renders the center pattern, a flex container that centres its children horizontally, vertically or both. It follows the shape of the other atom renderers. CenterRenderer is a unit struct, and an inherent impl gives it the associated constant NAME, which the DioxusPatternRenderer implementation returns from pattern_name.

## Reading the props
Lines: 24-51
render reads five booleans with get_bool_or: inline, horizontal, vertical, fullHeight and fullWidth, where horizontal and vertical default to true. The minHeight prop may be a string or a number, so a match on the optional Value handles three cases: a string used as is, any other value turned into a pixel size through as_number and map, and a missing value giving an empty string. Passing a reference to an if expression into style_with_props builds the min-height style, and that helper merges in the style from the props.

## Classes and the element
Lines: 52-64
The base class is built with format from five if expressions: inline-flex or flex, justify-center, items-center, full height and full width. Empty strings leave extra spaces, which are harmless in a class list. merge_class_name adds the className prop. The children come from child_patterns, and rsx writes a div with the class, the style, the shared root attributes and each child rendered through view.render_child.

```mermaid
flowchart LR
A[props] --> B[flex classes]
A --> C[min height style]
B --> D[div]
C --> D
```

The registry, defined elsewhere, holds a CenterRenderer under the name center, and programs reach it through that name.
