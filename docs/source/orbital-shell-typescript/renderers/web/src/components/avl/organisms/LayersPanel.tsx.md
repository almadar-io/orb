## What this file is for
Lines: 1-82

This file defines LayersPanel, a Figma style layers tree for an OrbitalSchema. The long header calls it a thin adapter over the generic items mode of FileTree: it flattens the schema into FileTreeItem values with schemaToLayerItems and renders a FileTree with the nav look, and it has no tree or panel logic of its own. The file sits in the avl organisms folder of the web renderer.

The header also documents the id scheme, a slash joined path of typed segments: orbital, page, trait, transition by index, slot by name and a pattern leaf that carries a slot index and a pattern path. It explains why a transition uses its index and not its event name, since two transitions can share an event, why the pattern path matches the address that the UI slot renderer stamps on elements, how nested children are numbered by their position in the raw array so that bindings still consume an index, and why the tree is rooted at orbitals and not at pages: a schema has no data that links a slot to a page route, and deriving one would be a guess, which the project's no heuristics rule forbids.

The imports are React with useMemo, the OrbitalSchema, SExpr and SExprObject types from the core package, FileTree with the FileTreeItem type and four parser functions from lib/avl-schema-parser.

## Small helpers for pattern rows
Lines: 79-116

isSExprObject is a type guard: its return type is value is SExprObject, so inside an if that calls it TypeScript treats the value as an object. It checks for null and undefined, the object type and not an array. normalizeChildren turns a children value into an array: nothing gives an empty array, an array stays as it is and a lone value is wrapped. The comment stresses that entries keep their original index, since the address walks the raw array and filtering first would shift later siblings to the wrong path.

distinguishingSuffix reads label, text or content as a plain non empty string, with no guessing, and otherwise returns undefined. patternRowLabel builds a row label from the type and the suffix with a dash, handles a non object target such as a config binding by printing it, and uses the word unknown when nothing is there.

## Flattening the schema
Lines: 118-201

pushPatternRows is recursive. It builds an id from the slot id, the slot index and the pattern path, pushes a FileTreeItem with the label, the parent id and an icon, and stops if the config is not an object. Otherwise it normalizes the children and calls itself for each object child with a path extended by children and the raw index. Non object entries are skipped but still use up their index.

schemaToLayerItems is the exported mapper. It makes an empty array and a Set of seen slot ids, then loops over the orbitals from parseApplicationLevel. For each orbital it pushes a root row, then a row for each page and each trait. For each trait it parses the trait data and the render-ui effects, then pushes a row per transition, labelled with the event or, when it is empty, the from and to states. For each render-ui entry in a transition it pushes a slot row once, tracked by the Set, and then the pattern rows from the entry's root. The function returns the array. A comment calls it pure and testable without rendering.

```mermaid
flowchart LR
A[OrbitalSchema] --> B[schemaToLayerItems]
B --> C[FileTreeItem list]
C --> D[LayersPanel]
D --> E[FileTree nav]
```

## Parsing ids back
Lines: 203-265

LayerIdParts is an exported interface of the typed segments, where only orbitalName is required and everything deeper is optional, with doc comments on the transition index, the slot index and the pattern path. parseLayerId is the inverse of the mapper. It splits the id on slashes, destructures the head and the rest, and matches the head against a regular expression, returning null when there is no orbital root. For each remaining segment it tries one regular expression after another, for page, trait, transition with digits, slot and pattern with a number and a path, and fills the matching field. A segment that matches none makes the function return null. The comment says a consumer should use it and not re-derive the expressions.

## The component and its use
Lines: 267-298

LayersPanelProps has the schema, an optional selected id, an onSelect callback and an optional onReorder callback that takes an id, a new parent id or null and an index. LayersPanel is a React.FC that computes the items in a memo keyed on the schema and renders FileTree with the nav look, the selected id and the two callbacks. The reorder callback is passed through to FileTree's onNodeReorder, which is presence gated there, so leaving it out simply means no dragging. The last line sets displayName.

The file exports schemaToLayerItems, parseLayerId, LayerIdParts, the props type and the component. Which panels use the id parser to resolve a click to its orbital is defined elsewhere.
