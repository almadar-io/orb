## What this file is for
Lines: 1-6

This file is the entry point for the SSR-safe subset of the UI package, meant for statically rendered sites such as Docusaurus built with webpack. The header says the subset contains no game engines, no Three.js and no browser-only APIs at module scope. That matters because importing a module runs its top-level code, and any use of a browser global there would crash a server-side build.

## Molecule exports
Lines: 7-36

The file contains only re-exports. Several blocks of blank lines remain under the comment labels Atoms and Scroll and trigger animation atoms, where earlier exports were removed. The molecule exports are FeatureCard with its props type, FeatureGrid with its props type, SimpleGrid, Container, StatDisplay, GradientDivider with its props type, and AnimatedCounter with its props type, all from components/core/molecules. Component and type are exported on separate lines, with export type for the types, so type names vanish at build time while components stay as values.

```mermaid
flowchart LR
A[ssr index] --> B[FeatureCard]
A --> C[FeatureGrid]
A --> D[SimpleGrid]
A --> E[4 more molecules]
```

## Decorative patterns
Lines: 37-49

A comment names the decorative patterns as pure SVG and SSR-safe, and the file exports GeometricPattern and its props type, then EdgeDecoration with the types EdgeDecorationProps, EdgeVariant and EdgeSide. Choosing exactly which components to list is how this entry keeps heavy modules out of a static site's bundle: a consumer that imports this entry never pulls the files that were left out. Static sites import this entry instead of the full package, and the molecules are defined in the molecules folder of the components tree.
