## What this file is for
Lines: 1-152
This module turns a physics, biology or chemistry node with mode set to 3d into a 3D scene. It reproduces what the web's LearningScene3D hands to Canvas3DHost: a canvas node in mode 3d made of drawables, which the canvas mapper then turns into a Scene3D. A rule runs through the whole file: a declared prop that the three host ignores in 3D is a typed error naming it, never a silent drop.

The imports bring in Scene3D, scene_from_canvas_node_themed, SceneTheme, CanvasSceneError, serde_json items, HashMap and the PI constant. Type aliases Fields for a JSON map and P3 for an array of three f64 keep signatures short. A private enum Pattern with Physics, Biology and Chemistry variants is used to branch, and it derives Copy and PartialEq so it can be compared and passed by value.

The rest of the top is constant data. SERIES_TONES lists series-1 through series-8, DIAGRAM_TONES mirrors the closed tone set in @almadar/core, and LABEL_COLOR is ink. COMMON_KEYS lists the props every learning canvas declares, including ARIA attributes that change no pixel. PHYSICS_KEYS, BIOLOGY_KEYS and CHEMISTRY_KEYS list each molecule's own props, and the PHYSICS_2D, BIOLOGY_2D, CHEMISTRY_2D and COMMON_2D lists name families that are 2D-only. Static slices of strings act as an allow list that the validation code checks against.

```mermaid
flowchart LR
A[COMMON_KEYS] --> D[Allowed props]
B[Own keys] --> D
C[2D only keys] --> E[Refused if used]
```

## Building the canvas node
Lines: 153-291
The public function learning_canvas_node_3d reads the node, finds the pattern name and maps it to the Pattern enum with a match, returning a typed error for any other name. It requires mode 3d and otherwise returns UnsupportedMode. It chooses the own and 2D-only key lists with a match returning a tuple.

Then three checks run in order. Every key in the node must be in one of four lists, using iter and any, or the error names the key. Every 2D-only key that is present and not inert is an error. Width and height must be numbers, and an error prop is refused as not yet drawn. The drawables come from physics, biology or chemistry, and the output map is built with type, mode, drawables, camera and showGrid, plus shadows and a pass-through list of keys.

The function learning_scene3d chains this builder with resolve_host_colors and scene_from_canvas_node_themed, using the question mark to pass errors up. The function resolve_host_colors mirrors the host's front stage: it clones the theme tones, overrides series tones from a series list with mark_color, makes an empty backgroundColor transparent, and resolves drawable colors.

## Colors and the camera
Lines: 292-405
The recursive resolve_items walks a mutable slice of JSON drawables with iter_mut. For a draw-mesh it resolves material color and emissive, for a draw-text its color, and for a draw-group it recurses into its items. Mutating through iter_mut and as_object_mut is how the file edits JSON in place.

The function mark_color returns a Result of String. An empty value takes the fallback tone, a tone name takes the theme color or white, a var or color-mix value is an error because the mapper has no access to page CSS, and a literal passes through. The function camera builds the camera object: the mode defaults to perspective, pos and controls are errors, zoom, fov, azimuth, elevation and target pass through, and the interactive flag becomes controls.

```mermaid
stateDiagram-v2
[*] --> Authored
Authored --> Tone : tone name
Authored --> Literal : css literal
Authored --> Refused : var or color-mix
Tone --> Resolved
Literal --> Resolved
Resolved --> [*]
```

## Physics drawables
Lines: 406-598
The private struct Body borrows its id, color and label as optional str references with a lifetime parameter, and stores positions and velocities as P3 arrays. The function physics reads bodies through the items helper, checks keys, and reads numbers with req_num and opt_num. The question mark operator carries errors up.

Constraints become cylinders between two bodies, and a spring or string kind is refused because 3D draws every constraint as a rod. A HashMap by id supports the lookup, and a constraint whose ends are missing is skipped. Each body becomes a sphere through mesh_sphere, with a billboard label and optional velocity and force arrows scaled by the velocity and force scales. Trails become polyline tubes, a fade of true is refused, surface3d goes to height_field_mesh, and vectors3d become arrows with labels.

## Height fields, biology nodes and the helix start
Lines: 599-900
The function height_field_mesh builds a sheet of nx by ny vertices, checks that the heights count equals nx times ny, and sorts the elevation bands with total_cmp. It forms two triangles per quad and groups faces by the band their centroid falls in, one polyhedron mesh per group. The result is a Vec of json drawables.

The biology function checks stageStyle, then reads nodes, which are refused if their state is highlight or muted or the shape is not in MESH_SHAPES. Edges become thin cylinders and optional labels, nodes become spheres with the series tone by index, and helix3d goes to helix. The Rung struct and the helix function begin here: a check_keys call, the authored rungs, and the count, which defaults to the number of authored rungs.

```mermaid
flowchart LR
A[nodes] --> B[by_id map]
B --> C[edges]
A --> D[spheres]
E[helix3d] --> F[helix]
```

## The helix and the chemistry canvas
Lines: 901-1192
The helix function computes two strands as arrays of points, using cos and sin of a twist angle with an unwound spread for the first rungs. It then emits beads, strand segments, a rung cylinder, a marker sphere and an optional label per index. Rungs beyond the authored list use a padding value, a muted rung with no id, found with unwrap_or on the get method.

The chemistry function checks bondStyle and the atoms, refusing charge and lonePairs, and assigns each distinct element a series tone in order of first appearance. Bonds look up atoms by id and are drawn as one, two or three parallel cylinders, spaced by bond_perpendicular, a unit vector across the bond with a fallback for a vertical bond. Bond states other than default are refused. Arrows are drawn with arrow_between and a label at the midpoint, atoms become spheres with element labels, and lattice3d goes to lattice.

## Lattices
Lines: 1193-1348
The struct Site holds a basis site with a key, a fractional offset, color, radius and three edge flags. The lattice function validates keys, requires a basis, and reads nx, ny and nz as counts. A closure named extent adds one along an axis when the site sits on that edge.

It loops three levels deep over the cells, builds a key string such as a-0-0-0, computes the position with std::array::from_fn, and tracks whether the site is inside the first cell. A selected id gets the selected color and a 1.4 radius, and with highlightCell on, sites outside the cell take the dim color. Positions go into HashMaps, then bonds use integer shifts and skip targets outside the block, dimming a bond if either end is dimmed.

```mermaid
flowchart LR
A[basis] --> B[sites]
B --> C[pos_by_key]
C --> D[bonds]
D --> E[cylinders]
```

## Drawable builders
Lines: 1349-1505
This section holds the small builders ported from learningScene3D. The function pos makes a position object. mesh_sphere builds a draw-mesh JSON value with optional id, shape, radius, pivot, segments, material and opacity. The function axis_rotation computes Euler angles aligning a Y-axis primitive with a segment, noting that scene z is world Y, with clamp before acos to avoid NaN. segment_length is the Euclidean distance.

The function cylinder_between returns Option of Value, None for a degenerate segment, and arrow_between returns a draw-group holding a shaft and a cone tip whose length is the smaller of eight shaft radii and thirty-five percent of the arrow. billboard_label makes a draw-text, and polyline_tube chains cylinders through points, downsampling to at most a given number of segments with windows and filter_map.

## Reading the node and how the crate uses it
Lines: 1506-1647
The last helpers read JSON without panicking. The function bad builds the typed error Unsupported3DContract from a field name and reason, join builds a dotted path, present treats null as absent, and inert says that false, empty text, empty lists and empty maps ask nothing of the scene. The function check_keys is strict for a pattern's props but lenient for a list row, detected by a path that ends with a closing bracket, so a row's own fields such as mass are left alone.

The typed readers number, opt_num, req_num, opt_int, opt_count, req_count, opt_bool, opt_str, req_str and opt_obj each return Result of Option and use transpose to flip an Option of Result. The items helper returns each list element with its path. The file ends with a mod tests declaration, which pulls the tests file in.

The scene dispatcher in the sibling scene module calls learning_scene3d for the three learning patterns, and a host reaches the same functions through this module.
