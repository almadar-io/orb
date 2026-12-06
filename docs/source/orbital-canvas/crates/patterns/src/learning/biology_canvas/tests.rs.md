## What this file is for
Lines: 1-48
This file is the test module of biology_canvas, declared in mod.rs as mod tests. It starts with use super::* to see the parent's private helpers, and also imports DiagramTheme and Weight from the theme module and DrawCommand from the packet crate. The helper close compares an optional float with a tolerance, and of filters a slice of shapes by ShapeType and returns references.

The foodweb function builds the props that the std-bio-foodweb behavior sends: five species as nodes whose radius is the population times 0.4 clamped between 6 and 55, directed edges labelled eats, four trophic bands, and a traces entry. The fixture is built from a table of tuples with map and the json macro, which mirrors the wire format the runtime uses.

## Foodweb bands, nodes and edges
Lines: 50-193
The first tests check the bands stack evenly down the canvas in series tones with the labels drawn first, that without bands no rectangles remain, and that a band color overrides the cycled series tone while two bands split the 400 pixel height. The test slices the shape list with a range to look only at the first eight shapes, since slicing returns a view without copying.

The node tests check nodes are tinted circles with centered labels below them, and that a node without a color cycles the series by index with a default radius of 16 and no id. The edge tests check a directed edge is a guide arrow shortened to each node's rim, using hypot to compute the unit vector, with its label at the midpoint, while an undirected edge is an ink line from center to center and an edge naming an unknown node is skipped.

The last test of this part renders a full scene with map and counts the Path draw commands whose stroke color and width match the guide tone and the normal weight from the theme. A matches! pattern with a guard does the counting. A control removes the traces and shows the packet shrinks.

```mermaid
flowchart LR
A[foodweb] --> B[bands]
A --> C[node circles]
A --> D[guide arrows]
A --> E[traces]
```

## Cell, compartments and node states
Lines: 195-292
The cell fixture models a selected nucleus inside a membrane. The test checks that the membrane compartment is a tinted ink ellipse, drawn first, with a label near the top. A second test passes two compartments to show defaults and overrides: default colors are ink for both color and fill, a lineWidth replaces the stroke weight role, and a dotted dash is carried through.

The state test checks a highlight node adds a ring four pixels outside the circle with no fill, using the highlight tone, so there are three circles for two nodes. When the state is muted, no ring is drawn, and the node and its label take an opacity of 0.35 while the other node keeps no opacity. Optional fields as Option values make these checks exact: an absent opacity is None, not a default number.

## Mitosis and phase ring stages
Lines: 294-480
The mitosis function builds a timeline of five stages where the state depends on a step number. Tests check five chips on the bottom strip with arrows between them, with colors muted, primary and fill for done, active and pending, and that pending text takes the label tone. Another test checks a stage color overrides the state fill and a later step changes the states, with a control from step 1. A single stage has no connecting arrow and no stages draws no strip. The compartment test checks that a dotted compartment carries its dash and that empty labels draw no text.

The phase ring fixture uses stageStyle ring on a 480 by 260 canvas. Tests check chips are placed clockwise from the top on a radius of half the smaller side minus 48, with chip width from the label length times 6 plus 10, that arrows stop 46 pixels short of each chip center and do not close the loop, and that long labels clamp to 84 and short ones to 26. A control switches the style to timeline and shows the layout changes.

```mermaid
stateDiagram-v2
[*] --> pending
pending --> active : step reaches it
active --> done : step passes it
```

## The DNA replication helix
Lines: 482-597
The replication_helix function builds eight base pairs with a fork position and per-rung states of new, open or paired. The main test checks the shape count is 14 strand segments plus 8 shapes for two unzipped rungs plus 18 for six paired rungs. It then checks the first bold strand segment sits at the right x and y given a separation of 28 plus a share of the maximum, and that new rungs use the accent color.

An unzipped rung is an eight pixel stub drawn from the strand, with its base letter placed beyond the stub, while a paired rung spans the 28 pixel separation. A second test shows a fully paired helix has no stubs and that moving the fork changes the split. A third test sets custom geometry, strand colors and rung colors and checks they apply, and that a missing base letter draws nothing, so the texts list is exactly G and C.

## Authored shapes, taps and the 3D refusal
Lines: 599-637
The authored shapes test checks that the shapes from the props are appended last. It then makes the scene interactive with an onShapeClick event and taps the ribosomes node, expecting an event with the id, type circle and an index that points into the derived list. It also taps the nucleus and expects the unnamed highlight ring, because that ring sits on top, which matches the web. A control with no interactive flag has no hits.

The last test checks that mode 3d returns Err with CanvasSceneError::UnsupportedMode, using matches! with a guard on the inner string, and that mode 2d succeeds with is_ok.

```mermaid
sequenceDiagram
participant T as Test
participant M as map
T->>M: mode 3d
M->>T: UnsupportedMode error
T->>M: mode 2d
M->>T: scene
```

## How the crate uses this file
Lines: 637-637
Nothing outside the file uses it, because it is compiled only for cargo test. It documents derive_shapes and map in the parent mod.rs by example, with fixtures named after the std behaviors that send those props, such as std-bio-foodweb, std-bio-cell, std-bio-mitosis, std-bio-phasecycle and std-bio-dna-replication.
