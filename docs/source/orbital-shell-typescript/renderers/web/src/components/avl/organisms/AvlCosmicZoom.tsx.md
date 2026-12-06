## What this file is for
Lines: 1-15

This file defines AvlCosmicZoom, the interactive orbital visualization that the header says now delegates to FlowCanvas. In version three the nodes are live OrbPreview renders of each orbital or transition, with two levels of navigation, an overview and an expanded one. The props interface is kept for callers written against the older version. The file sits in the avl organisms folder of the web renderer.

The imports are React, the OrbitalSchema type from the core package, the FlowCanvas component from the same folder and the ZoomLevel type from lib/avl-zoom-state.

## The preserved props
Lines: 16-43

AvlCosmicZoomProps lists fields with doc comments. The schema is a union of an OrbitalSchema object or a string, which is JSON text. The others are a className, a color, an animated flag, initialOrbital and initialTrait to select on mount, an onZoomChange callback that receives a ZoomLevel and a context object, a width and height that may be a number or a string, coverage data, and a focusTarget with a type that is orbital or trait and a name.

The union types show how loosely the older interface was typed so that existing callers keep compiling, as the header says.

## The component
Lines: 45-62

AvlCosmicZoom is a React.FC that takes props and returns a FlowCanvas. It passes only five of the props: schema, className, width, height with a default of 400 through the nullish operator, and initialOrbital. The other props, which are color, animated, initialTrait, onZoomChange, stateCoverage and focusTarget, are declared in the interface but are not passed on in this file, so they have no effect here. The comment on the section says the interface is preserved for backward compatibility. The last line sets displayName.

```mermaid
flowchart LR
A[AvlCosmicZoomProps] -->|5 props| B[FlowCanvas]
A -.-> C[6 unused props]
```

## How the crate uses it
Lines: 61-61

The file exports the props type and the component. Its callers are defined elsewhere. The real work is in FlowCanvas, in a separate file of the same folder.
