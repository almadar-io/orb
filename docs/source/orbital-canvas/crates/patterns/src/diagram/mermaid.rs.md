## What this file is for
Lines: 1-17
This module draws a mermaid code fence natively on the Rust renderer. It supports flowcharts, written as graph or flowchart, and state diagrams. It parses the text into a small diagram model, asks the layered module for a layout, and paints with the theme's colours. Every other mermaid kind is refused with a declared error so the host keeps showing the fence as code. In the diagram module it is one of the scene-only patterns, reached through its map function.

The imports name its neighbours: Pen, Ink and frame from the draw module, the layout types from layered, arrow_head from state_machine, a theme function, gap_once for one-time diagnostics, text_width for measuring labels and serde_json Value.

## The diagram model
Lines: 19-96
Direction, Shape and Line are plain enums that derive Debug, Clone, Copy and PartialEq. Copy means a value is duplicated on assignment instead of moved, which is allowed because the enums hold no heap data. Shape has eight variants, with Start and End standing for the star marker of a state diagram as source or target.

Node, Edge and Diagram are structs that own their data. An Edge stores node indices, not references, so the graph needs no lifetimes. Builder is a private struct with a Default derive. Its node method takes a mutable self borrow, finds a node by id with position and either updates label and shape or pushes a new one, returning the index. Option with unwrap_or_else supplies lazy defaults.

```mermaid
classDiagram
Diagram --> Node : nodes
Diagram --> Edge : edges
Diagram --> Direction : direction
Node --> Shape : shape
Edge --> Line : line
```

## The parser
Lines: 98-212
parse takes code and returns Result of Diagram or String. It builds an iterator chain: lines, flat_map splitting on semicolons, trim, and a filter that drops blanks and comment lines. Iterator adapters are lazy; they do nothing until consumed. The header is the first line, read with ok_or turning None into an error string. A match on the kind word handles graph and flowchart, with a direction match, or stateDiagram, where lines starting with direction change the direction. Any other kind returns an error naming it.

IGNORED_FLOW lists directives such as classDef and style. flow_line skips them with a one-time gap diagnostic, skips subgraph lines the same way, and otherwise reads a node group, then loops: read a link, read the target group, and push an edge for every source and target pair. That loop gives chains and fan-out. node_group returns the node indices and the remaining text with lifetime a, so the leftover slice is tied to the input string. It splits on the ampersand.

## Nodes, links and state lines
Lines: 214-351
SHAPES is a const array of nine tuples pairing open and close brackets with a Shape. Order matters because double brackets must be tried before single ones. node_ref scans for the id with char_indices and find, rejects an empty id, then splits the string and tries each bracket pair with strip_prefix, finding the close with find and slicing the label. Slicing by byte index is safe here because the indices come from the string itself.

link tries a table of operators, then an optional label between pipes, then the form with the label in the middle such as double dash, text, arrow. It returns a tuple of line kind, arrow flag, optional label and the remaining text. unquote strips surrounding quotes using and_then chains.

state_line handles state declarations, ignores notes and closing braces, and for a line with an arrow splits left and right. A closure named state maps the star marker to a start or end node and otherwise finds or creates a round node.

```mermaid
flowchart LR
A[parse] --> B[flow_line]
A --> C[state_line]
B --> D[node_group]
D --> E[node_ref]
B --> F[link]
```

## Layout and painting
Lines: 353-523
Constants set font size and padding. node_size measures a label with text_width and adjusts per shape: markers are small squares, circles use the larger side, diamonds and hexagons grow.

map reads the code prop with get_string and unwrap_or_default, parses it and converts the String error into the UnsupportedMode variant by passing the variant constructor to map_err. It builds NodeIn and EdgeIn lists, swapping width and height when the direction is vertical because the layered layout works left to right and the picture is transposed. It calls layered::layout with spacing metrics. A closure named place maps layout coordinates to canvas coordinates, undoing the transpose and flipping for bottom-up.

Then a Pen is made from the theme and frame. Edges are drawn first as polylines, dashed for dotted lines, with an arrow head and a label on a background rounded rectangle. Nodes follow, with a match over Shape that picks rrect, circle or polyline. The match is exhaustive, so a new shape would fail to compile until drawn. pen.finish returns the scene.

## Tests and crate use
Lines: 525-640
Tests check parsing of shapes, labels, chains and fan-out, link styles, start and end marks, refusal of other kinds and broken syntax, orientation for TD, LR and BT, and that each label is drawn once. The diagram module calls map for the name mermaid. The parse function and the model types are pub, so other code can reuse the parser; where is not shown in this file.
