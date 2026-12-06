## What this file is for
Lines: 1-37

This file defines ScaledDiagram, a layout wrapper that shrinks a large fixed-size diagram, such as a state machine view, so it fits the width of its parent. The header says the diagram renders at natural size, then the wrapper measures it and applies a CSS scale with a corrected container height so the surrounding layout flows properly. It emits no events and is not entity aware.

ScaledDiagramProps extends A11yProps with children and className. boxedChildren is a recursive helper. It spreads the element's children into an array and uses flatMap: for each child that is an HTMLElement whose computed display is not contents, it returns that child in a one-item array, and otherwise it recurses into the child and returns what that finds. The comment explains that slot wrappers render with display contents and have no width of their own, so the code looks through them to the nearest boxes. The instanceof check also narrows the type to HTMLElement.

MIN_DIAGRAM_WIDTH is 200 pixels, the size under which content is not treated as a diagram.

## Measuring
Lines: 38-92

The component reads direction from useTranslate and ignores t by naming it with a leading underscore. It holds two refs, for the wrapper and for the content, and a layout state that is either an object with a scale and height or null, with a generic type argument on useState.

measure is a useCallback with no dependencies, since it only reads refs. It returns if either element is missing or the container has no width. It then looks through the boxed children for a diagram. A child counts if its inline style has pixel width and height values matching a regular expression for leading digits, which is how StateMachineView sizes itself, or if its measured offsetWidth is above the minimum. The first match wins and the loop breaks.

If no child is large enough, layout is reset to null through a functional update that returns the previous value when it is already null, so React skips the render. Otherwise the scale is the smaller of one and the container width over the diagram width, so it never scales up, and the height is the diagram height times the scale. The update again returns the previous object when the numbers are unchanged, which avoids loops with ResizeObserver.

```mermaid
flowchart LR
A[boxedChildren] --> B[measure]
B --> C[MIN_DIAGRAM_WIDTH]
B --> D[layout]
```

## Observers and rendering
Lines: 93-153

One effect measures after two requestAnimationFrame calls, so the first paint has happened, and starts a ResizeObserver on the content element, so a lazily mounted diagram that grows it is measured again. The comment says it deliberately avoids observing DOM mutations, because a playing demo rewrites attributes on every tick and each measure forces a layout. Its cleanup cancels the frame and disconnects the observer, and it depends on children so it runs again when they change. A second effect observes the wrapper so container resizes trigger measure.

The wrapper Box clips overflow and takes the scaled height only once a layout exists. The inner Box is as wide as its content with width max-content, sets the transform origin to the top right in right-to-left text and the top left otherwise, and applies scale only when it is below one. The type check uses hasLayout and layout.scale in the same expression, which TypeScript accepts because hasLayout was computed from the null test in a const; the narrowing is carried through by that alias.

The component is exported by name with a displayName. Which pages wrap diagrams in it is defined elsewhere.

```mermaid
sequenceDiagram
ResizeObserver->>measure: size changed
measure->>setLayout: scale and height
setLayout->>contentRef: transform scale
```
