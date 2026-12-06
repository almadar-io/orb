## What this file is for
Lines: 1-23
ImportPreviewTree is a molecule that previews staged data before an import is committed. Its header says it groups units by their target entity, nests them by a parent reference, shows a field summary for each, lists skipped elements, and offers confirm and cancel actions. It is pure render: props go in and callbacks come out.

It imports primitives from the renderer's core barrel, a hook called useContentSurface, and the SurfaceMode and FieldValue types from the core package.

## Types
Lines: 24-68
ImportPreviewUnit holds a staging ref, a targetEntity, an optional title, a fields record of FieldValue, and an optional parentRef. ImportSkippedElement is a ref and a reason. ImportEntityDisplay holds a singular and plural label. ImportPreviewTreeProps extends A11yProps and adds the surface mode, units, skipped list, an entityDisplay record from entity name to labels, confirm and cancel callbacks and labels, an indent in pixels, and className. Record is a built-in generic type for an object with a given key and value type.

## Formatting helpers
Lines: 70-86
formatFieldValue turns a FieldValue into text with a chain of checks that the compiler uses to narrow the type: null becomes a dash, a Date becomes an ISO string, an array is mapped recursively with the same function and joined, other objects become JSON text, and everything else goes through String. Recursion here is plain function recursion. unitTitle returns the title or the ref, using the or operator. fieldSummary uses Object.entries, map and join to make one line of key and value pairs.

## The component
Lines: 88-135
The component destructures its props with defaults. useContentSurface gives an object with an optional className and a provide function, and the tile class comes from it or a fallback border style. The code groups units into a Map keyed by target entity, a Map being a built-in key to value collection. The check if group pushes to the existing array, otherwise it creates one.

renderUnit is a recursive arrow function inside the component. It looks up children by the unit's ref, renders a row padded by depth times the indent, then renders each child one level deeper. A React.Fragment with a key returns the row and its children together.

```mermaid
flowchart LR
A[units] --> B[groups by entity]
B --> C[roots and children]
C --> D[renderUnit]
D --> D
```

## Rendering the groups and actions
Lines: 136-197
The returned value is contentSurface.provide wrapping the tree, so descendants know they sit on a surface. If there are no units, a translated message shows. For each entity group the code builds a Set of refs, then splits units into roots and a childrenByParent map. A unit nests only when its parent ref exists in the same group, otherwise it is a root. The group label comes from entityDisplay with optional chaining and a fallback to the entity name.

Each group is a tile with the label and a Badge with the count. A skipped section follows when the list is not empty. Finally, if either callback exists, a row of buttons renders, with translated default labels. The component is a default and named export. The molecules import index re-exports it, and the rest of the crate that calls it is not shown in this file.
