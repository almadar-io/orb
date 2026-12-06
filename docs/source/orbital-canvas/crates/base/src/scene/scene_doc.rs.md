## What this file is for
Lines: 1-21
This file defines SceneDoc, the form in which the canvas crate holds a scene. A scene is a JSON node, and its top-level drawables list is pulled out of the node so that each drawable has its own shared handle. The module comment states the goal: when a scene is sent again, every drawable that did not change is shared, so the later stages (copy, theme, compare, scan) only touch the new ones.

SceneDoc is a plain struct with two fields. The frame is an Arc of a serde_json Value, and drawables is an optional Arc of a Vec of Arc Values. Arc is a reference-counted pointer that can be shared between owners, and cloning it copies a pointer, not the data. The derive line gives Debug, Clone, Default and PartialEq, so the whole scene can be compared and cloned cheaply. A From implementation turns an Arc of Value into a SceneDoc by calling whole.

```mermaid
flowchart LR
A[SceneDoc] --> B[frame]
A --> C[drawables]
C --> D[Arc Value]
```

## Building and reading a SceneDoc
Lines: 22-73
whole keeps a node intact and sets drawables to None. It takes impl Into of Arc Value, a generic argument bound by a trait, so callers can pass a Value or an Arc.

split takes a Value by value and moves the drawables out. It picks the root as the props object when there is one, else the node itself, using a mutable borrow. It then removes the drawables field and matches on the result: an array becomes a vector of Arcs, anything else is put back and the node is kept whole, and a missing field also returns whole. The early returns inside match arms show how Rust lets a match arm leave the function.

root returns a shared reference to the props or to the frame itself. node does the reverse of split: it clones the frame and, if drawables exist, inserts them back as an array. for_each_drawable takes a mutable dyn FnMut closure, a trait object that can be called many times and may change captured state. It visits the held drawables and the children through functions in the spring module, which is defined elsewhere, or falls back to the whole-node visitor when the scene was kept whole.

```mermaid
flowchart LR
A[split] --> B[SceneDoc]
C[whole] --> B
B --> D[node]
B --> E[for each drawable]
```

## Reading a scene from text with a memo
Lines: 74-137
SceneTextMemo remembers what the last scene text was read as. It has a public parsed counter for observability, the text before and after the drawables list together with the parsed frame, and a HashMap from each drawable's text to its parsed Arc Value. Keys are Box of str, an owned string slice.

SceneDoc::split_text takes the text and a mutable borrow of the memo and returns a serde_json Result. It first asks text_drawables where the list and its items sit. If the text is not plainly shaped, it resets the memo, parses the whole text and splits it. Otherwise it slices the text before and after the list. If those two pieces equal the memo's, the old frame Arc is reused; if not, the frame is parsed with an empty list and stored.

For each item the loop looks the piece up in the old memo by removing the entry, which moves ownership into a new map called held. A repeat inside the same text is found in held. Only a piece in neither is parsed, and the parsed counter goes up. The question mark operator returns early on a parse error. At the end the memo is replaced by held, so drawables that disappeared are dropped.

```mermaid
sequenceDiagram
Caller->>split_text: text and memo
split_text->>text_drawables: find spans
split_text->>Memo: look up each piece
Memo-->>split_text: shared Arc or none
split_text-->>Caller: SceneDoc
```

## Scanning JSON text by hand
Lines: 138-275
Two type aliases name the shapes used here: Span is a pair of byte offsets, and Member is a key slice with the span of its value. The Member alias carries a lifetime parameter, which ties the key to the text it borrows from.

text_drawables works on bytes. It reads the root object's members, requires nothing after it, and uses a local closure called only to find a key that appears exactly once; a duplicate key makes the result None so the caller parses normally. It looks in props if props is an object, else in the root, requires the list to open with a bracket, and records each item's span.

text_members reads an object's members, refuses keys with escapes, and returns the spans. skip_space, skip_string and skip_value are small scanners. skip_string honours backslash escapes. skip_value tracks bracket depth and skips whole strings so brackets inside strings do not count. These functions return Option, with None meaning the text is not in the expected shape.

```mermaid
flowchart LR
A[text_drawables] --> B[text_members]
B --> C[skip_value]
C --> D[skip_string]
B --> E[skip_space]
```

## Tests and how the crate uses it
Lines: 276-419
The test module checks four things. A scene read from text equals the scene split from its parsed node, for odd inputs such as escaped brackets, duplicate keys and non-lists, and malformed or empty text is refused. A scene read again shares every unchanged piece, shown with Arc::ptr_eq, which compares pointers, and the parsed counter. A split scene gives back the same node and the same visit order. Springs on a split scene show the same values as on a whole one and copy only the drawables they drive.

The tests also use SpringBank and SpringParts from the spring module, which is defined elsewhere, so the rest of the crate hands SceneDoc to the spring stage and other stages as the shared scene form. The file shows the idea of structural sharing: cheap pointer copies let a changed scene reuse the parts that stayed the same.
