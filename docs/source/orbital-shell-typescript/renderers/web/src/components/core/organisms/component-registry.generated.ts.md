## What this file is for
Lines: 1-11

This file is generated. Its first lines say it comes from a pattern-sync generator in the tools folder, must not be edited by hand, and records the counts at generation time: 267 patterns, 273 components, and nine lazy components in the AVL chunk. Following the repo rule, a change here means fixing the source of the generator and running it again.

Its job is to give the renderer one table from a component name, as it appears in a program's render effect, to the React component that draws it. Everything above the table is plumbing for that table.

## Eager imports
Lines: 12-200

About two hundred import lines pull in the components. They come from the molecules, the game and learning folders, the templates, the layout folder, and from one core module of the renderer that exports many small atoms in a single import (Badge, Card, HStack, Icon and dozens more). A few come from pattern wrapper files, such as ComponentPatterns and LayoutPatterns, which hold wrappers like ButtonPattern and BoxPattern.

The comment later in the file explains the wrappers: they adapt a raw component's API to the config format used by render_ui. Components with no wrapper are used directly. The imports are static, so the bundler includes all of these in the main chunk.

## Type guard and lazy loading
Lines: 202-238

AnyComponent is a type alias for a component taking a record of unknown values. isComponentType is a type guard: its return type value is AnyComponent tells the compiler that when it returns true, the argument is that type. Here it simply checks typeof for function.

lazyChunk takes a name and a loader that returns a promise of a module. It wraps React.lazy around a promise chain that looks up the named export, checks it with the guard, throws an Error with a clear message if it is missing, and returns it as the default export, which is the shape React.lazy expects. It then defines an inner ChunkWrapper function that renders a Suspense boundary with a null fallback around the lazy component, sets a displayName, and returns the wrapper. A closure keeps the lazy component alive for each wrapper.

The nine AVL components (AvlGlyph, AvlStateMachine, FlowCanvas, OrbInspector and others) are created this way with dynamic import calls. The comment explains why: their chunk carries the Studio-only pattern registry, the 3D scene and flow-graph libraries, so a program that renders none of them never downloads it.

```mermaid
flowchart LR
A[Dynamic import] --> B[lazyChunk]
B --> C[React.lazy]
C --> D[ChunkWrapper]
D --> E[COMPONENT_REGISTRY]
```

## The registry object
Lines: 240-518

COMPONENT_REGISTRY is an exported Record from string to React.ComponentType. Every entry is written as a getter, such as get 'Accordion'() { return Accordion; }, instead of a plain property. A getter runs when the key is read, so the lookup happens late and avoids problems from import cycles, where a binding might not yet be initialized when the object is built.

Several names map to the same component, for example Alert and AlertPattern, or Box and BoxPattern. The last entry, Text, is a semantic alias for TextPattern. The value type uses any for props, since the registered components all have different props and the registry cannot name them.

How the crate uses it: the slot renderer, which is the next large file in this folder, looks up a pattern name in this table to find the component to render. Adding a new pattern means regenerating this file so it appears here.
