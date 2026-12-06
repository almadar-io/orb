## What this file is for
Lines: 1-93

This file is the toolbox that every native renderer shares for reading pattern properties out of a render-ui spec. Its header calls them pattern rendering helpers. Egui, Dioxus and terminal backends all call the same functions, so they cannot drift apart. The file sits in the client module of the runtime crate and re-exports everything from the calendar module with pub use super::calendar::*, so a renderer that imports helpers::* gets the calendar functions too.

The imports show what it leans on: the kernel Value and ValueMap types, the route and row lambda parsers from the base crate, and the Evaluator and BindingContextBuilder from the eval crate. The color code starts here. NAMED_COLORS is a const slice of names and RGB tuples. parse_color_hex accepts hex in three or six digits or one of the shared names and returns an upper-case hex string, and None for junk, so placeholder text such as Color does not render as black. PALETTE_HEX is a fixed array of eight colors, palette_hex picks one by index with the remainder operator, and item_color_hex and get_color_or use them as fallbacks. Every one of these chains Option methods such as and_then and unwrap_or_else.

## RenderContext and the child hook
Lines: 95-203

ChildRenderFn is a type alias for a reference to a trait object of a closure type. It uses a higher-ranked bound, for<'b>, which says the closure works for any lifetime of the context it is handed. The first argument is a raw pointer, *mut (), that carries the backend's live ui or frame with its type erased. That keeps RenderContext free of egui and ratatui types, at the cost of the backend casting the pointer back.

RenderContext has a lifetime parameter and holds borrowed state: trait name, orbital name, current state, entity cache, a mutable form map, the editing entity, a mutable queue of pending events, the child hook, the per-trait content, the source trait and the canvas theme. Because every field is a borrow, building one copies nothing.

queue_event takes impl Into<String>, so callers can pass a str or a String. It pushes the event with the source trait, which is the trait that authored the control, falling back to the active trait. form_entry uses entry and or_default to create an empty string if absent. render_children asks child_patterns for each child and, for an @trait child, swaps the source trait for that subtree and restores it afterwards. render_one renders a single child.

```mermaid
classDiagram
RenderContext --> ChildRenderFn : child_render
RenderContext --> SlotContent : paints
RenderContext --> ValueMap : trait_content
```

## SlotContent and simple getters
Lines: 205-323

SlotContent is a struct holding the pattern name, the props, an optional entity and the source trait. Its key method builds a stable identity from the slot and the source trait, the twin of the web's slot-content key, so a renderer can reconcile a repaint of the same trait and give another trait a fresh subtree.

empty_trait_content returns a shared empty map using a static OnceLock. A static in a function is initialised once, on first use, and OnceLock makes that safe across threads. gap_to_px maps spacing tokens to pixels with a match. The get_string, get_bool, get_number and get_string_array family all follow one shape: view the props as an object, look up the key, check the type, and return an Option, with _or variants that supply a default. get_explicit_rows applies one precedence, rows then items then data.

## Row-set markers and entity rows
Lines: 325-439

resolve_row_set_markers walks props and replaces every row-set marker with the rows that a resolver closure answers. The resolver is passed as &dyn Fn, a trait object, and the doc says it is the kernel's one resolver. A reference that cannot be resolved becomes an empty list, never a stale copy. resolved_markers returns an Option: None means nothing changed, so an unchanged subtree keeps the same allocation and a renderer can tell its content is the same. It collects the changed indexes first and only then clones and writes the changed values.

get_entity_rows_from and get_entity_rows choose where a table's rows come from, in order: an inline entity array or object, a cache lookup by type name, then the explicit rows. One takes a plain map and the other takes a RenderContext.

## Row bindings and renderItem lambdas
Lines: 441-632

get_path resolves a dotted or bracketed path such as items[0].id against a Value. substitute_row_bindings is a recursive structural walk that replaces @param and @param.path strings in a lambda body with values from a row, using a match over the Value variants. is_empty_layout_node detects the idiom of an empty stack that means render nothing.

RenderItemLambda borrows its body, so it carries a lifetime parameter. render_item_lambda parses the three-element array form and collects an Option of parameter names with collect into Option of Vec. apply builds a BindingContext with the item and optional index, then eval_node walks the body. A node that is a call is evaluated by the kernel Evaluator, and if the evaluator rejects it, eval_expr falls back to structural substitution.

```mermaid
flowchart LR
A[render_item_lambda] --> B[apply]
B --> C[eval_node]
C --> D[Evaluator]
C --> E[substitute_row_bindings]
```

## Row actions
Lines: 632-748

evaluate_row_action_lambda parses an authored lambda, builds a binding context with the row, an anonymous default user, and optional entity and config, and evaluates it with the same evaluator the kernel uses. Errors are turned into strings with map_err. row_action_route resolves a navigatesTo destination, a literal or a lambda. row_action_is_shown returns true only when the condition evaluates to Value::Bool(true), so a malformed condition never shows an action. row_action_payload builds the event payload from the row id, the row, and extra fields the author declared, using let-else to reject a non-object payload. render_item_children applies the lambda to each row and renders each result through the child hook.

## Columns, buttons and form fields
Lines: 750-937

get_columns derives column specs from columns, then fields, then the keys of the first row, skipping id. Two closures, spec and from_arr, build the objects. ActionButton and FormField are plain structs with from_value constructors that return Option, so a malformed entry is skipped by filter_map in get_actions and get_fields. FormField accepts a bare string name as well as an object, with a default type of string, and reads options from either options or values.

## HUD stats, formatting and conversion
Lines: 939-1139

HudStat holds a source and a field, shared by the egui and Dioxus game-hud renderers. get_hud_stats reads the stats, items and elements keys, and for elements it also accepts a bind string such as source.field, splitting on the dot.

humanize_field_name turns firstName or user_email into First Name and User Email by walking characters with flags for the previous case and a separator. get_entity_field reads one field. format_value is a match over every Value variant that yields display text, so adding a variant to Value forces a decision here. inject_entity_data writes data into a pattern that names an entity type. build_form_payload parses each form string as a boolean, then as a number, otherwise keeps the text.

from_json and to_json convert between serde_json values and the kernel Value. from_json keeps whole numbers as Int. to_json keeps integral floats in the safe range as JSON integers, represents bytes and blobs through the base crate, flattens sealed values to objects, and shows a lambda as a placeholder string because a lambda cannot be serialised.

```mermaid
flowchart LR
A[serde_json Value] -->|from_json| B[kernel Value]
B -->|to_json| A
B -->|format_value| C[display text]
```

## Icons and tests
Lines: 1141-1543

icon_name_to_glyph maps icon names to Unicode glyphs with one large match whose arms join several names with a vertical bar. It returns a static string, and an unknown name becomes a bullet instead of a missing-glyph box.

The tests module checks slot keys, the empty layout rule, renderItem lambdas with one and two parameters, integer preservation in to_json, row-set marker replacement including the case where a failed resolver yields an empty list, and allocation sharing for unchanged props, using Shared::ptr_eq. It also checks the getters, humanize_field_name, format_value, colors, form payloads, row action conditions evaluated with the kernel evaluator, and route resolution that rejects a template string.

Every native renderer in the shells calls these helpers, and ClientCore uses get_string and format_value, as client_core.rs shows. The renderer code is defined outside this file.
