## What this file is for
Lines: 1-32
This file defines the contract between the Dioxus renderers and the rest of the shell, plus many helpers every renderer shares. The header says Dioxus renderers are pure functions from props to an Element: they read data from a read-only view, send user events through an EventSink, and recurse into children through the registry.

EventSink is a type alias for Callback of a tuple of event name and Value. The doc says Callback is Copy, so a click handler can capture it with move without cloning. SourceSinkFactory builds a sink for a given source trait. emit_event sends a payload under a declared event name only when both a sink and a name exist, using a tuple if let.

## Small builders and passthrough helpers
Lines: 34-157
TargetPoint is a Copy struct holding where a click fell and the element size. target_point has two bodies chosen by cfg attributes: with the native feature it downcasts the event data to a native type, and without it it returns None. emit_empty_event sends a null payload for a non empty name.

logged_row_route and logged_row_payload call core helpers and turn errors into log lines, using unwrap_or_else and map_err then ok. pattern_spec is generic over a key type with the bound AsRef of str, and takes impl IntoIterator of pairs, so callers can pass arrays, vectors or iterators. It builds an object Value with a type field. object_value and array_value build values the same way.

dom_passthrough filters props to aria, data, role, id, lang, dir and tabIndex with simple scalar values. nav_landmark starts with a navigation role and a default label and lets authored values replace them with retain. The DOC_NAV constants are class strings shared by documentation navigation bodies. typography_spec builds a typography spec.

```mermaid
flowchart LR
A[pattern_spec] --> D[object Value]
B[object_value] --> D
C[array_value] --> E[array Value]
```

## Class merging and value formatting
Lines: 159-419
merge_class_name joins a base class with the className prop. cn joins non empty parts and calls tw_merge from the tw_merge module, so a later conflicting utility replaces an earlier one the way the web's tailwind-merge does. layout_box_spec builds a box spec, and nested_value walks a dotted path through objects with the question mark operator.

The formatting functions copy the web's behavior. group_thousands inserts commas by checking the distance from the end. format_grouped_number mimics Intl.NumberFormat with minimum and maximum fraction digits, using the format! precision syntax with a star. date_parts, month_name and clock_text parse and show dates and times. plain_text mimics JavaScript String for each Value variant with a match. format_display_value formats by kind: date, time, datetime, currency, number, percent and boolean, with Yes and No from i18n. relation_cell_display and its helpers show relation rows by label, falling back to the id. format_cell_text chooses a relation label first, then the declared format.

## A second formatter and relation labels
Lines: 421-573
js_string reads scalars as JavaScript would, printing whole floats without a fraction. grouped_number, iso_parts and clock_label are a second set of helpers with their own argument order. format_field_value is the en-US, USD version of the web's formatValue, with the same format kinds. relation_label and relation_display_labels resolve hydrated relation rows using injected options. The two formatter families look alike, which a reader should know when picking one.

## The view types
Lines: 575-750
NavigationSink is a Callback of String. DockCommand is a Copy enum with two variants. DockContext holds a compact flag and a command callback.

DioxusView is the read only view handed to every renderer. It borrows with a lifetime a: trait name, orbital name, state, the entity map and the trait content are references, which means the view cannot outlive the data it points at. It also carries the sink, a source sink factory, navigation, dock, width, canvas theme, and theme controls. for_source builds a copy bound to a new source and sink, for_trait_source asks the factory for a sink, render_child renders a spec, skipping empty layout nodes, and render_node renders strings, arrays and objects. A string that names a trait embeds that trait's content in a keyed Fragment, so another trait's embed mounts afresh. to_owned copies into OwnedDioxusView, which owns Strings and has as_view to borrow again.

```mermaid
classDiagram
DioxusView --> EventSink : sink
DioxusView --> DockContext : dock
DioxusView <|-- OwnedDioxusView
```

## The renderer trait, the box base and the diff
Lines: 752-926
DioxusPatternRenderer is the trait every renderer implements. It requires Send and Sync, so renderers can be shared in an Arc across threads, and has two methods: pattern_name and render, which takes props, an optional entity, the view and the registry.

fanout_sink builds a Callback that sends a list of events when a trigger event arrives and passes all others through. BOX_ATOM_BASE is the class the web Box applies by default. number_value wraps a float. LineDiffKind and LineDiffLine describe a line diff. compute_line_diff splits both texts into lines and runs diff_range, which strips common prefix and suffix and splits the middle with diff_middle_snake. That function runs Myers' algorithm in linear space with forward and backward arrays of signed integers, and ends in unreachable! when no snake exists for differing texts.

```mermaid
flowchart LR
A[compute_line_diff] --> B[diff_range]
B --> C[diff_middle_snake]
B --> B
```

## Passthrough attributes, local sink and tile geometry
Lines: 928-1091
passthrough_attrs extends shared_root_attrs with title and a longer list of aria attributes. render_with_local_sink creates a relay Callback: events the caller's handle closure accepts stay local, and the rest go to the parent sink. The bound impl Fn with static lifetime means the closure owns what it uses.

PatternTileElement is an enum deserialized with a tag field named kind and lowercase variant names, with serde default for optional fields. PatternTileVariant and PatternTileGeometry are structs for the geometry. pattern_tile_geometry loads it once into a static OnceLock from the installed language data, returning Result with String errors and map_err at each step. pattern_tile_dimensions and pattern_tile_group read it. The group builds SVG g, path and circle elements, with a match inside the for loop.

## Tests
Lines: 1093-1176
The test module builds a real Dioxus VirtualDom. A Probe component counts how many times it is created, using use_hook. embed_app builds a DioxusView and renders a trait embed. created_after rebuilds the DOM and marks it dirty to switch the embed. One test shows that switching to a different trait creates the component twice, and a control shows that the same trait keeps its subtree, so the creation count stays one.

The rest of the crate imports these helpers: every renderer file in components uses cn, pattern_spec, merge_class_name and the view type, and registry.rs uses the trait and view.
