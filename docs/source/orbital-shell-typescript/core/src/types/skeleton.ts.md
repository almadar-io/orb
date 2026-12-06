## What this file is for
Lines: 1-52
This file defines the platform-neutral contract for awaiting-server skeletons. The header explains the idea. A server-backed trait renders through a server round trip. While it waits, an empty slot shows a skeleton shaped like what the server will render. Each data pattern declares its natural shape as the default of a universal skeleton prop, a lolo element may override it, the compiler folds the render that a transition's server effects lead to into a SkeletonNode attached as awaitRender, and each execution engine marks a trait as awaiting from send until fold or error.

SKELETON_VARIANTS is an array of nine strings written as const, which makes it a readonly tuple of literals. SkeletonVariant is derived with typeof on the array and an index type, so the union and the array are one definition. SkeletonVariantSchema is z.enum of the array.

SkeletonShape is an object type with a variant and optional rows, columns and fields counts. SkeletonSpec is a union of a variant name, the literal none and a SkeletonShape, and its schema uses z.union.

## Nodes and predicted renders
Lines: 46-70
SkeletonNode is a recursive union. It is either an object with a shape or an object with a stack of SkeletonNode values, which stands for a vertical stack such as a container's children. Because the schema refers to itself, SkeletonNodeSchema is z.lazy returning a union. Its annotation z.ZodType of SkeletonNode lets TypeScript accept the recursive definition.

AwaitRender names a trait, a slot and a skeleton node: the render that trait will fill into that slot. AwaitRenderSchema validates it. The last line re-exports the AwaitingTrait type from the generated kernel wire file, so the marker the engines use comes from the Rust kernel.

```mermaid
flowchart LR
A[SkeletonSpec] --> B[SkeletonShape]
B --> C[SkeletonNode]
C --> D[AwaitRender]
```

The barrel file index.ts re-exports the constants, schemas and types. The compiler and each shell, per the header, produce and draw these values.

```mermaid
classDiagram
SkeletonShape --> SkeletonVariant : variant
SkeletonNode --> SkeletonShape : shape
SkeletonNode --> SkeletonNode : stack
AwaitRender --> SkeletonNode : skeleton
```
