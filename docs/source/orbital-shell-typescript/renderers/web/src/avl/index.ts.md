## What this file is for
Lines: 1-33
This file is the public entry of the AVL sub-package of the web renderer, published as the ui avl path. AVL is the Almadar Visual Language, a formal visual notation for .orb constructs, and the header says version 3 unifies it with React Flow, so AVL primitives render inside React Flow nodes. The file defines nothing. It is a list of re-exports.

Each line has the form export of a component and its props type, with the type keyword marking the type, from a relative path. Mixing a value and a type in one export list works because type-only names are erased at build time. The first groups are atoms in four tiers: structural ones such as orbital, entity, trait, page and application; behavioral ones such as state, transition, event, guard and effect; data ones such as field, field type, binding and persistence; and expression ones such as operator, s-expression, literal and binding reference.

```mermaid
flowchart LR
A[AVL index] --> B[Atoms]
A --> C[Molecules]
A --> D[Organisms]
A --> E[Lib helpers]
```

## Drawing contract and molecules
Lines: 34-82
The next group exports the drawing contract: base props, the state role and effect category types, color tables for states, effects, operators and connections, the functions getStateRole and effectCategoryOf, and the field type shapes. A comment says the kinds come from core and std, so this file does not define them.

The molecules are SVG composites: state machine, circuit, glyph, orbital unit, closed circuit, emit and listen, slot map, expression tree, behavior glyph, transition lane and swim lane. Layout helpers export positions and path functions for rings, arcs, radial and grid layouts. The canvas types and zoom band helpers, and the converter from a schema to a flow graph, come from library files. The node and edge types for React Flow include system nodes, module cards, mini state machines, behavior and detail views, and several edge components.

## Layout, preview and editing helpers
Lines: 83-131
The ELK layout exports computeTraitLayout and edgePath with layout types. The UI projection group exports view level and preview types, graph builders such as schemaToOverviewGraph and canvasViewGraph, and played step types. OrbPreviewNode and its verify context and EventFlowEdge are exported as components. deriveEditFocusFromElement turns a clicked element into an edit focus by reading data-orb attributes, as the comment says, and useInlineTextEdit is a hook.

The canvas drag and drop group exports a provider, a drop event helper, two hooks and many types. The comment explains it mirrors the data drag and drop hook but uses a pointer sensor, because the browser's HTML5 drag path was swallowed by React Flow's pan and zoom.

## Organisms, play and decoders
Lines: 132-201
The organisms include the inspector, a layers panel with helper functions, and the interactive cosmic zoom group: the flow canvas, breadcrumb, legend, cosmic zoom scenes, click target and parsers for each zoom level. Further exports cover transition detail and explainer, effect chip, annotation types, a graph canvas with node types, a trait level parser, playback functions such as armsOf and firedTransition, dependency, deployment, layered and trait flow graph builders, canvas tools, knob editing components and the element edit access context with its helpers.

The last line exports typed decoders for the rich props of the AVL organisms, used at the compiled-app boundary.

## How the crate uses it
Lines: 201-201
Consumers import from the avl path of the package and receive all of these names. The atoms, molecules, organisms and library files live in other folders, and the following lessons in this batch explain several of the atom components.
