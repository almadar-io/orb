## What this file is for
Lines: 1-12
This file provides continuous semantic zoom for the unified AVL canvas. The header says React Flow nodes read the current zoom band from a React context and switch how they render. It imports createContext and useContext from React. ZoomBand is a union of four names: system, module, behavior and detail, from most zoomed out to most zoomed in.

## Thresholds
Lines: 14-20
ZOOM_BAND_THRESHOLDS is a constant object with a pair of numbers for each band, the lower and upper React Flow viewport zoom. The system band covers 0.1 to 0.4, module 0.4 to 1.0, behavior 1.0 to 2.5 and detail 2.5 to 5.0. The as const assertion makes each pair a readonly tuple of literal numbers, so indexing a pair at zero or one has a known type.

## Computing the band
Lines: 22-44
computeZoomBand takes a zoom number and compares it to the lower bound of each higher band in turn: below the module start it is system, below the behavior start it is module, below the detail start it is behavior, otherwise detail. Only lower bounds are used, so the upper bounds do not matter to the result. A zoom above five still gives detail.

zoomProgress takes a zoom and a band and returns the position within the band from zero to one. It destructures the band's pair into min and max, clamps the zoom with Math.max and Math.min, and divides the clamped offset by the range. A zero range returns 1 so it cannot divide by zero. The comment says it helps crossfades between bands.

```mermaid
stateDiagram-v2
[*] --> system
system --> module : zoom 0.4
module --> behavior : zoom 1.0
behavior --> detail : zoom 2.5
```

## Context and hook
Lines: 46-56
ZoomBandContext is created with createContext and the default value module, which is what a component outside any provider reads. useZoomBand wraps useContext, so node components call one function to read the band. A React context passes a value down the component tree without props, and every reader re-renders when the provided value changes. The canvas component that provides the value from the viewport zoom is defined elsewhere.
