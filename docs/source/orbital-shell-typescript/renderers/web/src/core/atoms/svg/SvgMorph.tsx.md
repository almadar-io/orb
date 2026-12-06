## What this file is for
Lines: 1-19
SvgMorph draws a small diagram of one thing turning into another: text becoming code, code becoming an app, or a circle becoming a square. It belongs to the svg atom family and carries the usual asRoot, width and height props. SvgMorphProps extends A11yProps with x, y, size, a variant of three literal strings, color, opacity and className.

## Small drawing components
Lines: 21-153
Four small function components do the parts. Each is typed React.FC with an inline props type and gets a displayName after its definition. TextLines draws three rounded rectangles of different widths with falling opacity, like lines of text. The widths come from a constant array and the loop is a map with the index. CodeBrackets draws two chevron paths, one pointing left and one pointing right, using round caps and joins. AppRect draws a rounded window outline with two bars inside, which suggests an interface.

FlowArrow draws a dashed line with a small triangle at its end, taking the start x, the y, the end x, a scale and a color. Every part multiplies its sizes by a scale, so one size prop scales the whole picture.

```mermaid
flowchart LR
A[TextLines] --> E[SvgMorph]
B[CodeBrackets] --> E
C[AppRect] --> E
D[FlowArrow] --> E
```

## Choosing the picture
Lines: 155-243
SvgMorph is a React.FC with a generic variant by default. It computes a gap and a middle line from the size. It then branches on variant. For text-to-code it lays out TextLines, an arrow and CodeBrackets from left to right. For code-to-app it uses CodeBrackets, an arrow and AppRect. The fallback draws a circle, an arrow and a rounded square, using primitive elements directly.

An inner variable of type React.ReactNode holds the result of whichever branch ran, an if and else chain that assigns once. The final step is the shared asRoot logic: with it, an svg with a viewBox; without it, the group in a fragment. Hero sections elsewhere in the crate use these pictures to explain the flow from idea to app.
