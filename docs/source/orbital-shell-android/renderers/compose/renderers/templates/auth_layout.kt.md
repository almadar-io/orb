## What this file is for
Lines: 1-35
This file defines AuthLayoutRenderer, a templates-tier Compose renderer for sign in screens. The tier comment says templates are content only. The screen has a branding panel on wide screens and a form column with the children. It has the usual props, Modifier and onEvent signature.

It reads the palette, geometry and density locals, then the app name with default My App, an optional logo node, an optional brandingContent node and a backgroundImage. JsonNull values are treated as absent with takeIf. home is a lambda that sends NAVIGATE_EVENT with a payload that points to the root path.

## The brand mark
Lines: 36-54
mark is a composable lambda taking a fill colour, an ink colour and a size. It draws a clickable Row with the button role and an action tag for NAVIGATE_EVENT. If a logo node exists, it is drawn with AlmadarNode. Otherwise a rounded Box shows the first letter of the app name, upper cased, over the fill colour. Then the app name appears in large bold text. Its colour depends on whether it sits on the primary fill or on a plain surface.

```mermaid
flowchart LR
A[logo node] --> C[brand mark]
B[first letter] --> C
C --> D[home event]
```

## Wide layout with branding
Lines: 55-86
AlmadarBoxWithConstraints sets wide when the width reaches the large breakpoint. If showBranding is true and the screen is wide, the left half is a Box with the primary colour. It can show a background image through ImageRenderer, then a gradient overlay from the primary and primaryHover colours at 90 percent alpha, then a Column with the brand mark at the top and either the brandingContent node or a default welcome text below.

## The form column
Lines: 87-100
The right half is a scrollable Box with the background colour, padding that depends on width, and content centred. Inside, a Column limited to a maximum width draws the mark above the form when the screen is narrow, since the branding panel is hidden there, and then every child with RenderChild. The form itself arrives as children from the runtime.

```mermaid
stateDiagram-v2
Narrow --> Wide : width reaches large
Wide --> Narrow : width shrinks
```

The shell resolves this renderer by pattern name. AlmadarColoredText, ImageRenderer and NAVIGATE_EVENT are defined elsewhere in the package.
