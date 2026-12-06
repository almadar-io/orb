## What this file is for
Lines: 1-14
This file declares draw-text, the neutral text drawable. One descriptor, DrawTextProps, has two backends: paintText here for 2D and billboarded text in the 3D scene of orbital-canvas. It paints a string at a scene position with font, colour and alignment. The React component renders null because the host paints it.

The imports are type-only except isValidScenePos from the drawable contract.

```mermaid
flowchart LR
A[DrawTextProps] --> B[paintText]
C[DrawTextAnimation] --> A
D[DrawTextReveal] --> A
A --> E[DrawText]
```

## Alignment types
Lines: 15-24
DrawTextAlign and DrawTextBaseline are string unions that copy the values of the DOM types CanvasTextAlign and CanvasTextBaseline. The comment explains why: the pattern-sync scanner indexes only the components folder and cannot see ambient TypeScript library types, so it would turn them into a generic json type. Writing them out gives a concrete enum. They are structurally the same, so the values still flow straight into the painter's text style.

## Animation and reveal
Lines: 26-65
DrawTextKeyframe has an at position and optional opacity, offsetX and offsetY. DrawTextAnimation has durationMs, startMs, loop and keyframes. It is said to work in the orbital painter only, and the TS painter ignores it.

DrawTextReveal is a letter-by-letter reveal: glyph i starts at startMs plus i times perGlyphMs, rises from an offset below and from opacity zero, eased out.

## The props
Lines: 67-120
DrawTextProps extends DrawableBase with type draw-text. The required fields are text, position and color. Optional fields cover anchor, offsets, font, align, baseline, opacity, then layout: width, height, fit of none or shrink, minSize, wrap, maxLines, truncate and lineHeight. Then come measure, animation, reveal and maxWidth, and editing fields: caret, caretColor, selection start, end and colour, and preedit for input-method text. JSDoc default tags record the defaults. Most of the layout and editing fields belong to the orbital painter, and the comments say the TS painter ignores animation and reveal.

## Painting
Lines: 122-140
paintText is a PaintFn. It returns for an invalid position, asks the projector for the anchor point, with centre as the default anchor, adds the offsets, saves state, sets alpha when needed, calls painter.text with the string, position and a style object, and restores. Only colour, font, align and baseline are passed, which matches the comment that the TS painter handles the simple case.

DrawText is a stub that returns null, and it is the default export.

```mermaid
sequenceDiagram
paintTextLayer->>paintText: each item
paintText->>Projector: anchorPoint
paintText->>Painter2D: text with style
```

## How the crate uses it
Lines: 140-140
Callers of paintText are not in this file. The paint dispatch and the draw text layer molecule are defined elsewhere in the game components.
