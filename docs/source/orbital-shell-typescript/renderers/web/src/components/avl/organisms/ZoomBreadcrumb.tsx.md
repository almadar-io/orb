## What this file is for
Lines: 1-35
ZoomBreadcrumb is a small React component in the AVL organisms folder of the web renderer. It draws a breadcrumb overlay in the top left corner of the FlowCanvas that tells the user where they are in the zoom hierarchy of an Orbital program. The file begins with 'use client', a marker that tells a bundler the module runs in the browser.

It imports React, the useTranslate hook from the core UI barrel, and the ZoomBand type from lib/avl-zoom-band. The import type keyword form used for ZoomBand is erased at compile time. ZoomBand itself is defined elsewhere, but the maps in this file show its four values: system, module, behavior and detail.

ZoomBreadcrumbProps is an exported interface. The band is required, and the application, orbital, trait and event names are optional, marked with a question mark, so the type says each may be undefined.

Two constants are typed Record<ZoomBand, string>. A Record over a union of string literals forces the object to have exactly one entry per band, so adding a band without extending the maps is a compile error. BAND_LABEL_KEYS holds translation keys and BAND_ICONS holds Unicode glyphs written as escapes.

```mermaid
flowchart LR
A[ZoomBand] --> B[BAND_LABEL_KEYS]
A --> C[BAND_ICONS]
D[ZoomBreadcrumbProps] --> E[ZoomBreadcrumb]
```

## Building the segments
Lines: 36-60
ZoomBreadcrumb is an exported constant typed React.FC<ZoomBreadcrumbProps>, a function component whose props are destructured in the parameter list. It calls useTranslate to get the t function, which turns a key into display text.

The component builds an array of segments, each an icon and a label. The array is typed with an inline object type. The first segment is the application name when present. The second is always the band, using the icon and translated label for the current band.

The next segments depend on how deep the zoom is. The orbital name appears for the module, behavior and detail bands, the trait name for behavior and detail, and the event name only for detail. These are plain if statements with comparisons on the band, so the breadcrumb grows one level for each step the user zooms in.

## Rendering the overlay
Lines: 62-75
The returned JSX is a div positioned absolutely at the top left with Tailwind utility classes. It maps over the segments. For each one it renders a React.Fragment keyed by index, which lets a map return several sibling elements without adding a wrapper node. A greater than sign separator is rendered before every segment except the first, using the short circuit && form.

The last line sets displayName on the component. Components declared as arrow functions assigned to a constant can lose their name in some tools, and the explicit string keeps React devtools readable.

```mermaid
stateDiagram-v2
[*] --> System
System --> Module : zoom in
Module --> Behavior : zoom in
Behavior --> Detail : zoom in
Detail --> Behavior : zoom out
```

## How the rest of the crate uses it
Lines: 75-75
The organisms index.ts re-exports ZoomBreadcrumb and ZoomBreadcrumbProps. FlowCanvas is the intended host, since the comment says it is placed over the canvas, and it passes the current band and names. The component holds no state of its own and depends only on its props and the translate hook, so it is easy to test in isolation.
