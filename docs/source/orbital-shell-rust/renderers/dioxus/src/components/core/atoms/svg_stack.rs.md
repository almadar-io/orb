## What this file is for
Lines: 1-17
This file is the native Dioxus renderer for the svg-stack pattern. It lives in the Dioxus renderer crate of the Rust shell, in the core atoms folder, next to one file per pattern. The imports pull in merge_class_name and the DioxusPatternRenderer trait from the renderer module, shared_root_attrs and DioxusPatternRegistry from the registry, and the prop helpers and Value from orbital_core.

SvgStackRenderer is a unit struct, a struct with no fields. It carries no state, so a value of it costs nothing. Its associated const NAME holds the pattern name "svg-stack". An associated const is a constant that belongs to a type and is read as Self::NAME.

## Reading props and computing the layers
Lines: 18-51
The impl of DioxusPatternRenderer for SvgStackRenderer is a trait implementation. A trait is a set of methods a type promises to provide. Here pattern_name returns the NAME constant, and render receives the props as a Value, an optional entity, a DioxusView and the registry. The unused arguments start with an underscore so the compiler stays quiet.

Inside render every prop is read through helpers with a default: get_number_or for x, y, width and height, get_color_or for the color, and get_string_array for labels. The layer count is cast to usize and clamped between 2 and 4, so a bad prop cannot produce a broken stack. Clamp is a method on ordered numbers that pins a value to a range.

The layer specs are built with an iterator chain. The range 0 to layers is reversed, mapped by a closure, and collected into a Vec of tuples. A closure is an inline function that can capture variables from around it, here x, y and labels. Each tuple holds the shifted x, the shifted y, an opacity, a label and a stroke opacity. Reversing the range draws the back layers first. Labels use get on the vector followed by cloned and unwrap_or_default, which turns a missing label into an empty string without panicking.

```mermaid
flowchart LR
A[props] --> B[helpers]
B --> C[layer specs]
C --> D[rsx group]
D --> E[svg root]
```

## Rendering the SVG
Lines: 52-74
The as_root flag decides whether this renderer draws its own svg element or only a group meant to sit inside another svg. When it is not the root, shared_root_attrs carries the common attributes onto the group; otherwise the inner attribute list is empty.

The rsx macro turns the markup-like block into a Dioxus Element. A for loop inside it draws one rect per spec, and an if draws a text label only when the label is not empty. The spread syntax with two dots merges a vector of attributes into the element. The function ends with an if expression, so the last branch is the return value: a full svg with a view box, or just the inner group.

```mermaid
flowchart LR
A[as_root] -->|true| B[svg wrapper]
A -->|false| C[inner group only]
B --> D[Element]
C --> D
```

How the rest of the crate uses it: the registry, defined elsewhere, holds a renderer per pattern name and calls render when a spec names svg-stack. Other SVG patterns can place this one inside their own svg by setting asRoot to false.
