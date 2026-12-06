## What this file is for
Lines: 1-53
This file is the shared layout engine for AVL state machine diagrams, built on ELK, a graph layout library. The header says it was extracted from AvlTraitScene so that two renderers share one computation. It computes where each state node, transition edge and label goes, and later in the file, how a whole orbital's traits nest as boxes.

Imports are types from elkjs, the MountedOrbital and MountedTrait types from core, traitLevelFromMounted and TraitLevelData from avl-schema-parser, and getStateRole with StateRole from avl-theme. LayoutNode holds a state's id, position, size, initial and terminal flags, a role and a transition count. LayoutEdge holds the event, effects, guard flag and text, an index, the label box, the edge points and flags for self and backward edges. ElkLayout is the nodes, edges and overall size.

## State sizes and loading ELK
Lines: 55-86
stateWidth gives 160, 130 or 110 pixels by the number of transitions, which makes busy states wider. STATE_H is 40. The ELK engine is held in a module variable typed as a Promise or undefined. loadElk uses the nullish assignment operator to start a dynamic import only on first use and to reuse the promise afterward. A comment says elkjs is large and only diagrams need it. A dynamic import returns a promise for the module, which lets a bundler split the code into a separate file.

TraitLayoutMetrics lets a renderer that draws real nodes provide measured sizes: functions for node and label size, spacings, an orthogonal flag and a direction of ltr or rtl.

## Laying out one trait
Lines: 88-238
flowOrder lists states in breadth-first order from the initial states, using a queue array and a seen set. The non-null assertion on shift is safe because the loop checks the length. Unreachable states are appended in declaration order.

computeTraitLayout counts transitions per state, then builds an ELK graph object with the layered algorithm and a long list of option strings. The direction is LEFT for rtl and RIGHT otherwise. With metrics it adds orthogonal routing, model-order strategies and a FIRST layer constraint for initial states. Conditional spreads add options only when needed. Children are state nodes with their labels, and edges carry labels sized either by the metrics or by a formula using the event text length and effect count.

It then awaits the layout. Node positions and sizes are read with nullish defaults. Each edge gets points assembled from its sections: the start point, bend points and end point. isSelf compares from and to, and isBackward compares the x positions of the two states, reversed for rtl. The result carries width and height with defaults of 600 and 400.

```mermaid
flowchart LR
A[TraitLevelData] --> B[computeTraitLayout]
C[loadElk] --> B
B --> D[ElkLayout]
```

## Edge paths
Lines: 240-271
roundedEdgePath draws an orthogonal polyline with rounded corners. With fewer than three points it falls back to edgePath. Otherwise for each interior point it measures the incoming and outgoing leg lengths with Math.hypot, clamps the radius to half of each leg, and emits a line to the point before the corner and a quadratic curve through the corner to the point after it. A zero radius gives a plain line. edgePath joins points with move and line commands and returns an empty string for none.

## Orbital layout types and constants
Lines: 273-406
A group of exported interfaces describes a whole mounted orbital laid out as nested trait boxes. OrbitalBoxKind is machine, collapsed or chip. OrbitalBox has the trait, kind, a lane flag, a parent, a container flag and geometry. OrbitalStateNode, OrbitalTransitionEdge, OrbitalEmbedEdge, OrbitalWire, OrbitalGroup and OrbitalLoop describe states, edges, embeds, wires between traits, boxes for linked orbitals and folded self-transitions. OrbitalLayout collects them all. OrbitalLayoutOptions has the expand depth, open and closed sets, open loops, metrics, character width and a wire label sizing function.

Constants set paddings and heights. LOOP_FOLD is 3: a state with that many self-transitions draws them as one chip. LOOP_LINE is 18. loopKey joins a trait and state with a null character. The small interfaces Point and Rect are local.

## Helpers for boxes
Lines: 409-453
sectionPoints collects points from an ELK edge. boxWirePath returns a two-point connector between two rectangles: if one is wholly right of the other, from its right side to the other's left; the reverse for left; otherwise top to bottom or bottom to top by the centres.

boxKind decides how a trait draws: a trait with one state or fewer is a chip, an opened one a machine, a closed one collapsed, and otherwise it depends on whether its depth is below the expand depth. compactSize computes a chip or collapsed box size from the name length and a character width. packOptions returns ELK options for the rectpacking algorithm, adding a target width when given.

## Computing the orbital layout
Lines: 455-586
computeOrbitalLayout begins by indexing traits by name and building a level for each with traitLevelFromMounted. It splits traits into three groups: a lane of traits that neither render nor link, a tree of rendering traits, and linked traits grouped by orbital in a Map. Each rendering trait's effective parent is found by walking up until an ancestor that renders. Parent and child maps and the root list follow. Wire pairs are grouped by from and to using a key built with an arrow character.

boxNode builds an ELK node recursively for a trait. A trait that is not a machine and has no children becomes a sized leaf. A machine gets state nodes, partitioned from a group of child boxes, with edges for each transition. Self-transitions in a state with three or more are folded: they are skipped as edges, recorded in a loops list, and the state grows taller to leave room. The options set layered layout, orthogonal routing and partitions. The root graph uses rectpacking over the roots.

## Reading the result
Lines: 588-694
After awaiting the layout, a recursive walk function carries an x and y offset down the tree. For each node it reads edges, parsing the id string by splitting on colons to recover the trait and transition index, and pushes transition edges with offset points. For each child it dispatches on the id prefix: b: for a box, g: for a group, k: for a child group and s: for a state.

Next the lane of non-rendering traits is packed below, then the groups of linked orbitals below that, each with another ELK call, and the total size grows. Embed edges join a parent's state to a child box using boxWirePath, and wires join two boxes with a label in the middle. The function returns every list and the overall size. The AVL scene components elsewhere call computeTraitLayout and computeOrbitalLayout and draw the result.
