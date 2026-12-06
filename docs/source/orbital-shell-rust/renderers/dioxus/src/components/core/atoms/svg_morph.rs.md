## What this file is for
Lines: 1-23
This file renders the svg-morph pattern, a small diagram that shows one thing turning into another: text becoming code, code becoming an app, or a generic circle turning into a square. It is one of the svg atoms that can be a full svg or a group in a larger svg. SvgMorphRenderer is a unit struct. Its trait implementation returns the string svg-morph as the pattern name, without a NAME constant.

## Choosing the drawing
Lines: 24-59
render reads the position, a size scale, a variant with a default of generic, a colour and an opacity. The gap between the two parts and the middle height are derived from the size. A match on the variant string decides the content. For text-to-code it positions the end of the left part and the start of the right part, then composes three helper elements with rsx: text lines, a flow arrow and code brackets. Code-to-app does the same with brackets, an arrow and an app rectangle. The default arm draws a circle, an arrow and a rounded square with inline rsx.

The helper calls are written inside braces in rsx, which inserts an existing Element value, so small drawing functions can be composed like building blocks. The match is an expression whose arms all return an Element.

```mermaid
flowchart LR
A[variant] --> B[text-to-code]
A --> C[code-to-app]
A --> D[generic]
B --> E[helper elements]
C --> E
D --> E
```

## Root or group
Lines: 60-75
The asRoot flag, width, height and shared attributes follow the pattern of the sibling svg atoms. The content is placed in a group with the class and opacity. When as_root is true it is wrapped in an svg with a view box, otherwise the group is returned alone.

## The helper drawing functions
Lines: 76-145
The rest of the file is four private functions, each taking positions, the size and a colour string slice, and returning an Element. text_lines draws three bars of different widths and opacities, using an array of tuples and enumerate to space them down the page. code_brackets builds two path strings with format, a left chevron and a right chevron, and draws them with rounded caps. app_rect draws an outlined window with two filled bars inside it at different opacities. flow_arrow draws a dashed line and a small triangle polygon at its end. Every measure is multiplied by the size, so one number scales every part consistently. Because these are plain functions and not components, they hold no state and are called directly.

The registry, defined elsewhere, registers the renderer under the name svg-morph.
