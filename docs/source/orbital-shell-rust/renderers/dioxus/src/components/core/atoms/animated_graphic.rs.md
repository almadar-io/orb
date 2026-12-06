## What this file is for
Lines: 1-15
This file is the renderer for the animated-graphic pattern in the Dioxus shell. A graphic can be inline SVG markup, an image address, or child patterns, and it is wrapped in a box that carries animation settings as CSS custom properties and data attributes. The animation itself is defined by stylesheets elsewhere.

AnimatedGraphicRenderer is a unit struct with no fields. It implements the DioxusPatternRenderer trait, whose pattern_name method returns the string animated-graphic. A trait is a set of methods that a type promises to provide, so the registry can hold many different renderers behind one interface.

## Reading props
Lines: 16-58
The render method takes the props as a core Value, an optional entity, a DioxusView and the DioxusPatternRegistry, and returns a Dioxus Element. The class comes from merge_class_name, which adds the pattern's base classes to any the props supply. The helpers get_string, get_string_or, get_bool_or and get_number_or come from the core client helpers and give defaults: animation draw, duration 1200 and a cubic bezier easing. Options from get_string are filtered to drop empty strings, and numbers are kept non negative with max.

A closure named dim reads width or height. A match with a binding pattern, value at a group of Number or Int alternatives, turns numbers into pixel strings and keeps non empty strings. The style string is built with format and then extended with push_str for width, height, stroke and fill colours. The role is set to img only when alt text exists, using Option map.

```mermaid
flowchart LR
A[props] --> B[style string]
A --> C[svg or src or children]
B --> D[rsx div]
C --> D
```

## Building the element
Lines: 59-77
child_patterns reads the children from the props and the trait content. The rsx macro then builds a div with the class, style, role, aria label and two data attributes that record the animation name and the animate flag. Inside it, an if let chain picks one of three bodies: the SVG markup inserted with dangerous_inner_html, an img for a source address, or each child rendered through view.render_child.

In the crate, the pattern registry, defined elsewhere, holds an instance of this renderer and calls it when a program names the animated-graphic pattern.
