## What this file is for
Lines: 1-56

This is the test module of the graph canvas mapper. It is declared in the parent file as a child module under cfg(test), and its first line, use super::*, imports every item of the parent, including private ones. That is why these tests can call internals such as settle, links, node_color and composed directly: in Rust a child module may see the private items of its ancestors.

The helper path_of returns a reference to one draw command by index. The first tests check the web compatible pieces: hash_seed and mulberry32 must reproduce values taken from running the TypeScript original in node, label truncation must cut at 22 characters with an ellipsis, and edge_stroke must change width between the thin and normal strokes and never the opacity. Helpers opts and nodes_of build a LayoutOpts and a vector of parsed nodes with a fixed label width, using the json! macro and collect into a Vec.

```mermaid
flowchart LR
A[hash_seed] --> B[mulberry32]
C[truncate_label] --> D[22 chars]
E[edge_stroke] --> F[Width only]
```

## Layout against d3
Lines: 57-241

The circular and grid test checks node positions against the web formulas and asserts that the returned View is the identity. node_at builds a node at a given position. force_cases reads a JSON fixture file whose path is built at compile time with the concat! and env! macros, using CARGO_MANIFEST_DIR so the test finds the file from any working directory.

force_drift runs the real settle function on a fixture case's start positions, links, goals and radii, then returns the largest distance between the native result and the positions recorded from d3. The main test asserts that drift stays below one millionth of a pixel for every case. A control test perturbs one starting point and asserts the drift becomes large, which proves the comparison can fail.

Another test checks that the force layout is deterministic by running it twice and comparing, that nodes end up separated by more than 16 pixels using nested index loops, and that adding edges changes the layout. The last layout test compares nine nodes against positions from the web's d3 setup, allowing six pixels of difference, and its comment explains why: the port is exact pairwise where d3 uses Barnes-Hut.

```mermaid
sequenceDiagram
participant T as Test
participant F as Fixture
participant S as settle
T->>F: read cases
T->>S: start and links
S->>T: settled nodes
T->>T: compare drift
```

## Node fixtures and colors
Lines: 243-334

One test checks that a node keeps its given start only when both coordinates are non zero. The file defines two fixtures taken from real std behaviors: path_props is a concept map with groups and parent edges, and deploy_props is a topology graph with tone colors, a selected unit and edge labels. The helper circles filters a list of Item values to the circle shapes using filter_map and a match with a guard, returning references through as_ref on a boxed Shape.

The color tests assert that groups take series tones in first seen order, that an ungrouped node is muted in a mixed graph but series-1 when no group exists, that an explicit color wins, and that an empty color falls back to the group tone. The selection test checks the selected node is larger by four pixels with the bold stroke, with a control that removes the selection.

## Drawn items
Lines: 336-464

The edges test checks that edges are drawn first, faint, at the link opacity and thin width, and that the label sits at the midpoint four pixels up, with a control for showLabels off. The let-else form with a panic arm unpacks the expected Item variant.

The marks test builds proposed and suggested nodes and checks the proposed edge is dashed at 0.4 opacity, a proposed circle is dotted at 0.55 with a pulse ring, and a suggested node has a ring and one Dot item. The badge test checks the disc radius clamp, the two text commands with weights, and that a badge of one draws nothing. The label weight test checks that a selected label is weight 700 and an unselected one keeps the theme weight. The scene test checks the pattern name, the viewport size, the leading Clear, and that the last command is a label.

```mermaid
flowchart LR
A[Edges] --> B[Marks]
B --> C[Badges]
C --> D[Labels]
```

## Taps, blank states and sizes
Lines: 466-557

The tap test finds a node's packet coordinates by composing the fit transform with the graph view, then asserts that a tap emits the node click event with the id and the row payload, and that an empty corner emits nothing. Controls remove the handler, and turn off interactive and draggable. The priority test checks that a mark click event replaces the node events, that a plain node emits two events in order, and that a badge region emits its own event while the node body away from it does not.

The blank state test loops over an array of props for an empty graph, a loading flag and an error, and asserts exactly one draw command, the Clear. The last test checks that with no viewport the width defaults to 800 and the height comes from the prop.

The rest of the crate does not use this file: it is compiled only for tests, and it exercises the layout, color, item and hit logic of the graph canvas mapper in the parent mod.rs.
