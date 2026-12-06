## What this file is for
Lines: 1-27
This module tells components whether their element is on screen. It is the native counterpart of a browser's intersection observer, which the Blitz shell does not have. It is compiled only for native non-wasm builds, as gated in lib.rs.

Snapshot is a Copy struct holding an optional rectangle of four floats, x, y, width and height, and the viewport size. A manual Default impl gives no rectangle and a zero viewport. Intersection is a Copy struct with a visible flag and two fractions: how much of the element is shown, and how much of the viewport height the overlap takes. Using fixed size arrays of f32 keeps these types Copy and cheap to compare, which matters because they are stored in signals.

## Computing the overlap
Lines: 29-88
intersection takes a snapshot and a margin array in top, right, bottom, left order, like CSS. let else with an array pattern unpacks the rectangle, and no rectangle means not visible. The function grows the viewport by the margins, takes the overlap of the two boxes with max and min, and clamps negative widths to zero. visible is true when the overlap area is above zero, and the fractions guard against division by zero.

root_margin parses a CSS root margin string such as ten pixels and twenty percent. It splits on whitespace, rejects zero or more than four values, and expands one to four values into four edges with a match on a slice pattern, where each arm names the elements: one value fills all edges, two give vertical and horizontal, three and four follow CSS rules. Each value must end in px or a percent sign. The question mark after parse returns None on a bad number, and percentages use the viewport height for top and bottom and the width for left and right.

```mermaid
flowchart LR
A[Snapshot] --> B[intersection]
C[root_margin] --> B
B --> D[Intersection]
```

## Observers and layout sync
Lines: 90-134
NEXT_ID is a static AtomicUsize that hands out ids. OBSERVERS is a thread_local RefCell of a map from id to a Signal of Snapshot, a Dioxus reactive value.

use_visibility is a hook. It makes a signal, then uses use_hook_with_cleanup with two closures: the first picks an id and registers the signal in the map, and the second removes it when the component is dropped. It returns the id and the signal. The component places the id in its markup, and the layout pass can find it.

sync_layout is called after each layout with the window and a list of id and bounds pairs. It reads the window size, copies the observers into a Vec so the map is not borrowed while signals change, and for each one finds its rectangle by id. It builds a new Snapshot and calls set only if it differs from the current value, read with peek, which does not subscribe. Skipping equal values avoids needless re-renders.

```mermaid
sequenceDiagram
participant C as Component
participant V as visibility
participant L as Layout pass
C->>V: use_visibility
L->>V: sync_layout positions
V-->>C: signal set
```

## Tests and use
Lines: 136-170
One test builds a snapshot where thirty percent of a box shows at the bottom of the viewport and checks visible, the element fraction and the viewport fraction, then checks a box fully below the viewport is not visible. Another checks that a margin of ten pixels and twenty percent expands to all four edges and that bad text returns None.

The native shell calls sync_layout, and renderers that animate or load content when visible call use_visibility and intersection.
