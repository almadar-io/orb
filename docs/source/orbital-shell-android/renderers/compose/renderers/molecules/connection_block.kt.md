## What this file is for
Lines: 1-18

This file renders the connection block on Android: a green callout under the heading Building On What You Know, holding markdown content. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback. Its imports add drawBehind and Size for a custom accent bar.

## The callout
Lines: 19-45

ConnectionBlockRenderer reads the theme palette, a container shape and the heavy border width. A Row fills the width, is clipped to the shape and gets a background of the success color at 10 percent opacity. The drawBehind modifier draws a rectangle on the left edge with the heavy border width and the full height, in the solid success color. This is how Compose draws an accent bar without a second layout element, since the lambda runs in a draw scope whose size is the box size. The padding is applied after the drawing, so the bar sits at the outer edge.

Inside, a link glyph in the success color sits beside a Column with the fixed heading in h6 text and a MarkdownContentRenderer. The renderer is called with props built as JSON: the content string and the source trait, so events from links in the markdown keep their origin.

```mermaid
flowchart LR
A[ConnectionBlockRenderer] --> B[link glyph]
A --> C[heading]
A --> D[MarkdownContentRenderer]
```

The block keeps no state and sends no events of its own. The pattern registry, defined elsewhere, maps the pattern name to this function. The activation block and bloom quiz block in the same folder are sibling learning callouts with the same card style.
