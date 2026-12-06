## What this file is for
Lines: 1-41
This module is the single canonical navigator and mutator for render-ui pattern trees, plus the code that replays edit patches onto a resolved orbital. It was promoted out of the builder app so the studio client, the contextual-edit path and the overlay replay share one implementation. It works on the serializable pattern node of the resolved IR, never on React components with function props.

PatternValue is a union type of strings, numbers, booleans, Date, null, undefined, a PatternNode or a readonly array of values. PatternNode is an interface with optional type and children and an index signature for any other prop. An index signature lets a type carry arbitrary named members as long as their values fit the listed union.

## Edit addresses and patches
Lines: 43-100
EditFocusLevel is a string union of seven levels, from node to orbital. EditFocus is plain data describing a canvas selection, with a required label and a level and orbital name.

RenderUiPatchOp is a union of replace, insert, remove, set-prop and rebind. RenderUiPatchAddress names a trait, transition, optional state, slot and a path such as root.children.2. RenderUiPatch carries the op, address, an optional fingerprint used to re-anchor the patch, and the fields each op needs: node, index, prop and value.

```mermaid
classDiagram
RenderUiPatch --> RenderUiPatchAddress : address
RenderUiPatch --> PatternNode : node
RenderUiPatch --> PatternValue : value
```

## Node primitives
Lines: 102-208
childrenOf returns the children array, or the nested props.children that some IR passes emit. navigatePatternPath splits a dotted path, treating a leading root as a label, and walks it. The current value is either a node, an array or null, and each step narrows it with Array.isArray and typeof checks. It returns null on a missing step, and null if the walk ends on an array.

splitPatternChildPath uses a regular expression with the nullish coalescing operator to pull a parent path and index out of a path. setPropAtPath, replaceChildAtPath, insertChildAtPath and removeChildAtPath mutate the tree in place and return a boolean for success, so a missed path is a false result rather than an exception. insertChildAtPath clamps the index to the end and uses splice. replaceNodeInPlace deletes all keys of the target and copies the source over, so references to the root stay valid.

## Fingerprints
Lines: 210-249
stableValue turns a value into a deterministic string, showing nested nodes by type only. fingerprintNode sorts the non-children keys, joins key and value pairs, and adds the type and child count. A fingerprint is a structural identity that survives a path shift. findByFingerprint recursively searches the tree and returns the matching path.

## Applying patches
Lines: 251-381
RenderOverlayResult holds a count of applied patches and the list of stale ones. The comment says stale patches are surfaced, never dropped silently.

asInlineTrait narrows a trait reference to a Trait using the in operator, with no cast. RenderRootAddress names a transition, optional state and slot. renderRootOf walks the trait's transitions and uses renderUiEntriesOf, imported from another module, to find the render for the slot. An exact transition wins, and with an empty transition the first match is kept using the nullish assignment operator.

findRenderUiRoot looks up the trait by name. resolvePath checks the stored path and fingerprint and falls back to a fingerprint search. applyOnePatch uses a switch over the op, calling the mutators. replace on root swaps the contents in place. applyRenderOverlay loops over the patches, counts successes and collects stale ones, returning both.

```mermaid
sequenceDiagram
Caller->>applyRenderOverlay: patches
applyRenderOverlay->>applyOnePatch: patch
applyOnePatch->>renderRootOf: address
applyOnePatch->>navigatePatternPath: path
applyOnePatch-->>applyRenderOverlay: true or false
```

## How the crate uses it
Lines: 381-381
By the header, the studio client, rabit's contextual-edit path and the overlay replay all import these functions instead of keeping copies. The pattern registry validation of inserted nodes is left to the caller, and the type modules are defined elsewhere.
