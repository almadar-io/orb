## What this file is for
Lines: 1-37
This file defines AnimatedGraphic, a core atom that shows an SVG graphic and animates its strokes or fills. The SVG may come from a URL, which is fetched and inlined so its paths can be styled, or from an inline string. The first line, use client, marks the module as a client component for frameworks that split server and client code.

The animation type is GraphicAnimation, a union of draw, fill, pulse and morph. AnimatedGraphicProps extends the HTML attributes of a div, minus the keys of A11yProps, plus A11yProps. The doc tag accessibleName alt tells the pattern tools which prop names the element for assistive technology. The fields are className, src typed AssetUrl, svgContent (which wins over src), animation, animate, duration with default 1200, delay, easing, width, height, strokeColor, fillColor and alt.

```mermaid
flowchart LR
A[AnimatedGraphic] --> B[useFetchedSvg]
A --> C[applyDrawAnimation]
A --> D[applyFillAnimation]
A --> E[applyPulseAnimation]
A --> F[applyMorphAnimation]
```

## Fetching the SVG
Lines: 39-66
useFetchedSvg is a custom hook, which is a function whose name starts with use and that calls other hooks. It keeps the text in state and a cache object in a ref, so already fetched files are not fetched again within one component instance.

The effect clears the state when there is no source, returns a cached value if present, and otherwise calls fetch. It throws when the response is not ok, reads the text, and stores it unless a cancelled flag has been set. A failure sets the state to null. The effect returns a cleanup that sets cancelled to true, which prevents a late response from updating state after the source changed or the component unmounted. That is the standard guard against race conditions in effects.

## The four animation helpers
Lines: 68-137
Each helper takes the container element and some settings and writes inline styles on the SVG elements it finds with querySelectorAll. They are plain DOM code, outside React, which is why the component applies them in effects.

applyDrawAnimation finds shape elements and, for those with a getTotalLength function, sets the dash array to the path length and the dash offset to zero when animating or to the full length when not, with a transition on the offset. A dash offset equal to the length hides the line, and animating it to zero draws it. applyFillAnimation does the same at 60 percent of the duration and then fades the fill opacity in over the remaining 40 percent, starting after the stroke. applyPulseAnimation sets an animation on the svg element, named ag-pulse, repeating forever, or none. applyMorphAnimation scales each shape from zero and fades it in with a transition on all properties.

```mermaid
sequenceDiagram
AnimatedGraphic->>Network: fetch SVG
Network-->>AnimatedGraphic: SVG text
AnimatedGraphic->>AnimatedGraphic: apply animation helper
```

## The component
Lines: 139-236
AnimatedGraphic is built with React.forwardRef, so a parent can get the root div. It uses a ref for the container, the fetch hook only when no inline content exists, and a resolved SVG chosen with the nullish operator. A previous animate ref is stored but never read.

setRef is a callback ref that merges the internal ref and the forwarded one: it assigns the node to the internal ref and then either calls the forwarded function or assigns to the forwarded object. The casts to MutableRefObject are needed because React's ref object type is read only.

Three effects follow. One applies the stroke colour override to the paths after the SVG is injected. One sets the hidden initial state when the SVG first loads: for draw and fill it sets the dash offset to the length and the fill opacity to zero for fill, and for morph it scales the shapes to zero. The third waits one animation frame, so the hidden state is painted first, and then runs the helper for the chosen animation. Its cleanup cancels the frame.

## Rendering and use
Lines: 238-262
The component returns a fragment with a style element defining the ag-pulse keyframes and a div. The div has the merged ref, classes, size, a role of img only when alt text exists, and the remaining props. If an SVG string is available it is placed into an inner div with dangerouslySetInnerHTML, which inserts raw markup and is safe here only if the SVG source is trusted, and the inner div is hidden from assistive technology. Otherwise the children render. The file ends with a displayName.

The comment on animate says it is controlled externally or through AnimatedReveal, defined in the next file in this folder, which can drive such atoms.
