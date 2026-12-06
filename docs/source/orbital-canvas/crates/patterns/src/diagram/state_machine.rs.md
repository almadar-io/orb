## What this file is for
Lines: 1-128
This module draws the AVL state-machine diagram, the Rust counterpart of AvlStateMachine.tsx. One drawing routine serves three patterns: state-machine-view, jazari-state-machine, which uses gear shaped nodes, and state-graph. A trait's states and transitions are laid out left to right, coloured by tone, and the diagram can show an execution position: the active state, the fired transition and the visited path. Layout comes from the layered module, where the web used ELK. The file also draws a whole orbital, a set of nested trait boxes, further down. It sits in the diagram module of the patterns crate.

The top has imports and a block of constants for font size, pill and node heights, margins and effect chips. A function mono_chars counts UTF-16 units of a string with encode_utf16 and multiplies by a character width, copying how the web sizes a pill by text length. Reading code units rather than chars is a deliberate match to the web behaviour.

TraitData, StateInfo and TransitionInfo are plain owned structs that derive Debug and Clone. They hold names, flags, guard text, effect names and emitted and listened events. Small helper functions glyphs_of, strings, flag, source_names and guard_of read optional JSON values. Each is a chain of Option combinators, get, and_then and unwrap_or_default, which turn a missing or wrongly typed field into a default instead of an error. guard_of parses a guard into an SExpression and formats it back to text.

```mermaid
classDiagram
TraitData --> StateInfo : states
TraitData --> TransitionInfo : transitions
TransitionInfo --> Guard : guard text
Opts --> NodeShape : node_shape
```

## Reading trait data and options
Lines: 129-370
The impl block for TraitData has two constructors that return Option. from_level reads TraitLevelData JSON. The question mark on get and as_array leaves early with None if the shape is wrong. Transitions are built with flat_map: a transition whose from field is a list becomes one TransitionInfo per source. The inner closure uses move to take ownership of the cloned fields, and each iteration clones them for the new value. The index comes from the data or falls back to the position through map_or.

from_trait reads an inline Trait JSON with a stateMachine object, where effects are arrays whose first element names the operator, and events come from emits and listens through a local closure named events.

NodeShape is a Copy enum with Pill and Gear. Opts holds all the display options and runtime marks: direction, header, active state, active transition, visited states, selection and the three click event names. Opts::from_props reads them with a closure s that drops empty strings.

## Measuring and preparing the layout
Lines: 371-527
pill_width, label_size, gear_diameter and node_size compute sizes from text lengths. A guard adds two extra rows to the label. A Diagram struct borrows the trait data and options with the lifetime a, so it cannot outlive them, and holds the Layout, its size and a private Header.

prepare builds NodeIn and EdgeIn lists, skipping transitions whose states do not exist, and remembers the original transition index per edge in edge_of. After layered::layout it uses drain to take the edges out, puts them back under their original transition slot and fills gaps with empty edges, so edge i always matches transition i. Then it computes a header with the entity field chip and listens and emits rails, deciding between one row and a wrapped layout, and returns the Diagram.

```mermaid
flowchart LR
A[TraitData] --> B[prepare]
C[Opts] --> B
B --> D[layered layout]
B --> E[Header]
D --> F[Diagram]
E --> F
```

## Drawing helpers
Lines: 529-620
HeaderItem is an enum with a tuple variant for the fields chip and one for a rail, and a width method that matches both with an or-pattern. caption builds the subtitle text. rounded takes an orthogonal polyline and rounds each corner: it computes leg lengths with hypot, clamps the radius to half of each leg and replaces the corner by points of a quadratic curve. arrow_head is pub(super), visible to the parent module only, which is why mermaid can import it. It rotates a triangle by the angle of the last segment. gear_points walks teeth around a circle to make a gear outline.

## Painting states and transitions
Lines: 622-900
The impl block on Diagram has paint, taking a mutable Pen. It reads theme tones from the pen and, with no states, draws a dashed empty box and returns. Otherwise it draws the header, an initial-state dot and arrow, and then every transition wire. A fired transition is drawn dashed, thicker, in the focus colour, and wrapped in pen.animated with a Motion that shifts the dash offset, which makes marching ants; the closure passed in borrows the wire and stroke. An active state gets a breathing ring made of a Motion whose keyframes vary opacity.

Next come the label pills. Next-possible transitions from the active state have dashed borders. Each pill holds a guard diamond, the event in mono text, effect chips from effect_glyph and a guard text row. When click events are configured, the pill is a hit region whose Emit values carry a payload built with json!. The state boxes start after that: pills or gears, with terminal rings and selection halos drawn first.

## States, badges and the header
Lines: 901-1030
The state loop ends by drawing the name, a numbered circle for visited states, a now badge on the active state and a hit region that emits the state id when state_click is set. paint_header draws the title and caption, collects the items into a Vec of HeaderItem, and places them on the same row when they fit or wraps them below. Matching over HeaderItem draws either a mono text chip or a rounded rail with a kind label and an event name.

## The mounted orbital model
Lines: 1031-1217
A second diagram begins here, for a whole mounted orbital. MountedState is a type alias of StateInfo. MountedTransition, MountedTrait, MountedWire and Mounted mirror the MountedTrait data of program/self with mounted true. Mounted::from_value returns None unless there is at least one trait, so the caller can fall back to the single trait view. It uses filter_map with a question mark so rows missing a name are skipped.

OrbitalOpts holds the orbital-only props: active states, route steps, an expansion depth, a selected trait, a select event and direction. trait_steps reads pairs of trait name and index. from_props uses the route if given, or the single fired transition otherwise.

## Placed shapes and the build context
Lines: 1218-1503
BoxKind has Machine, Collapsed and Chip. The Placed structs hold results with coordinates: boxes, states, edges, folded loop counts, embed links, wires between traits and orbital groups. OrbitalDiagram gathers all of them with the lane and group tops and the total size. Constants name box padding, headers and folding thresholds.

Ctx holds the options and a HashMap from a trait name to its child traits. Its kind method picks Chip for a single state, Machine when the depth is below the expand depth and Collapsed otherwise. compact gives sizes for the non-expanded kinds. build recurses on children and returns a pair of a BoxIn for layered and a Named record. It unzips results with a tuple of Vecs. For machine boxes it counts self transitions, folds three or more on one state into a count chip, and builds the node and edge lists for layered, remembering metadata in named.edges.

```mermaid
flowchart LR
A[Mounted] --> B[Ctx build]
B --> C[BoxIn tree]
B --> D[Named]
C --> E[layered compound]
E --> F[collect]
D --> F
```

## Collecting and laying out the orbital
Lines: 1504-1801
Collected gathers boxes, states and edges. collect walks the output of layered::compound together with the Named tree and pushes placed shapes, matching edges to their metadata by index. box_wire_path chooses a straight connector between two boxes depending on which side they lie on. wire_label_size sizes wire labels.

prepare_orbital is the main function. It splits traits into the rendering tree, a background lane and linked orbitals, builds a lookup map by name and a closure effective_parent that climbs parents until a rendering one, with a hop guard against cycles. It builds root boxes, calls layered::compound, collects them, then lays out the lane and linked groups below, shifting boxes with layered::shift. Embed links connect a child box to the state it is embedded in, and wires between traits are merged by from and to pairs with a list of events. The result is an OrbitalDiagram with margins added.

## Helpers on the orbital diagram
Lines: 1802-1852
actives returns the active state names for a trait, given in the options or taken from the trait's instances. The lifetime t on the method ties the returned slices to both self and the trait. step_of finds the step number of a transition in the route using next_back so the last matching step wins. first_step, wire_on_route and depth_of are small queries; depth_of walks parents with a guard against loops.

## Painting boxes
Lines: 1853-2025
paint on OrbitalDiagram draws captions for the lane and linked area, dashed group frames, then every box. For each it computes whether the trait is active, fired or chosen, picks fill by depth parity with is_multiple_of, draws a glow ring for fired traits, a chevron to show collapsed or expanded, a circle icon, the name and linked entity, and a badge listing active states when collapsed. If a select event is configured, the header becomes a hit region that emits the trait name.

## Painting edges, wires and states
Lines: 2026-2279
After the boxes it draws dotted embed links and initial-state markers, then transition edges with three levels of emphasis: lit by the route, possible next, or quiet. Wires between traits are shown only when on the route or touching the selected trait; a closure named shown takes a reference to a reference, which is the type filter hands to its predicate. Labels follow with step number badges and a guard diamond. Last come the state boxes, with an active tint from mix, terminal rings and a count chip for folded self loops.

Elsewhere in the crate, state_views calls prepare, prepare_orbital and the paint methods for the three patterns, mermaid imports arrow_head, and the layered module supplies the layout. Pen, Motion and effect_glyph::chip are defined in other files.
