## What this file is for
Lines: 1-60
This file implements the data-list pattern for the Dioxus renderer of the Rust shell. A data list shows rows of an entity as a list, a card list, a compact list, a chat-style message list or a feed. DataListRenderer is the unit struct that plugs into the renderer registry, and almost all of the work happens in a function component called DataListBody.

The imports pull helpers from the renderer module of the same crate and from orbital_core, where Value, the dynamic value type of the runtime, and the client helper functions such as get_string live. Both are defined elsewhere, so this file only uses them.

A private struct Field describes one column of the list: its name, label, variant, format, icon, color map and label map. The function fields_of builds a Vec of Field from the props. It looks under the key fields and then columns, using find_map over an array of names. It then uses filter_map with the question mark operator inside a closure, which returns None early and drops that entry when a definition has no name or key. The question mark operator on an Option works like an early return of None.

```mermaid
flowchart LR
A[Props Value] --> B[fields_of]
B --> C[Field list]
C --> D[DataListBody]
D --> E[Dioxus Element]
```

## Small helpers, dates and feed grouping
Lines: 60-311
Several small pure functions follow. badge_variant looks up a raw cell text in an optional color map and turns the word destructive into danger. A match with a guard (Some(color) if color == "destructive") lets one pattern branch carry an extra condition. label_for maps a text through an optional label table and falls back to the original with unwrap_or.

says_nothing_when_empty decides whether an empty list renders nothing at all: it is true only when emptyMessage is declared as an empty string and no title, description or action is declared. empty_pattern builds the spec for an empty-state pattern from the props, falling back to a translated string from the crate's i18n module. These specs are plain Value trees, so the renderer stays data-driven: it builds a description of a child pattern and hands it to the registry.

action_pattern turns one item action and a row into a button pattern. It asks logged_row_route for an href and reads an event name, and it returns None when neither exists. The question mark after logged_row_payload also returns None from the whole function. overflow_items builds the menu entries for actions that do not fit inline. Each entry either carries a link or an event of the form __dl_act with the row and action indexes, which the body later decodes.

Date and feed helpers come after these. The file carries its own small date parser, so the feed variant can compare message times without a date library. days_from_civil converts a year, month and day to days since the Unix epoch using integer arithmetic and div_euclid, which rounds toward negative infinity so that years before 1970 still work. offset_seconds reads a timezone offset such as 0100 or 01:00.

parse_millis reads an ISO date or datetime and returns Option of i64. It splits on T or a space, parses each part with parse and ok, and uses the question mark to bail out on any bad piece. A datetime with no offset counts as UTC. Option-returning parsing keeps failures as values instead of panics.

group_indices buckets row indexes by a field, in first-seen order, and returns a Vec of label and index list. feed_continues decides whether a feed row continues the previous one: the sender must match and the gap must be between zero and the window in minutes. reply_count_of accepts an Int, a Number or a numeric String, and reply_label picks a singular or plural translation.

```mermaid
flowchart LR
A[parse_millis] --> B[days_from_civil]
A --> C[offset_seconds]
A --> D[feed_continues]
E[group_indices] --> F[feed rows]
D --> F
```

## DataListBody setup and state
Lines: 313-460
DataListBodyProps derives Props, Clone and PartialEq, which Dioxus needs to compare props between renders. It holds the props Value, an OwnedDioxusView and a registry. An owned view exists because a component cannot borrow from its parent across renders; the renderer's render method later calls view.to_owned to make one.

DataListBody is a function component returning Element. It reads pageSize and keeps a signal called visible created with use_signal, a Dioxus hook for local reactive state. A signal is read by calling it and changed with set. The rows come from get_entity_rows_from, and take limits them to the shown count.

The relay is an EventSink, a Callback built with Callback::new and a move closure. It handles three kinds of events. The private event __dl_more grows the visible count, __dl_act decodes the row and action indexes and forwards the action's real event to the outer sink, and every other event passes straight through. The body then derives a view with for_source, so child patterns send their events to the relay, and defines a closure render that asks the registry to render a spec.

The early returns come next: a skeleton while loading, an error message in a typography spec, nothing or an empty state when there are no rows. Then the fields are sorted by variant role into the title, avatar, overline, badge, progress, caption and body groups with filter and closures. std::ptr::eq compares references by address to find the title field.

## Actions, row opening and look classes
Lines: 460-587
The variant, look, item click event and enter animation are read next. A match with an or-pattern and a binding (kind @ ("fade" | "rise" | "scale" | "slide")) names the matched string so it can build a class. renderItem is converted by render_item_lambda, defined elsewhere.

row_actions precomputes, for each row, the indexes of actions that pass row_action_is_shown. The closure actions_el then builds the action cluster for a row. It splits the indexes at max_inline into inline buttons and an overflow menu, a slice split with ranges. Closures here capture rows, actions and render by reference, and the code stops click propagation when the whole row is clickable.

row_open and row_id are small closures. row_id uses the row id when present and otherwise the position. Class strings come from matching on look and gap, and use_context-style lookup try_use_context checks whether the list sits inside a card surface. The more button spec is built only when more rows remain, with has_more_local and then, which turns a bool into an Option.

## The message variant
Lines: 588-723
When the variant is message, each row becomes a chat bubble. The code picks the content field, a timestamp field with date format, and a sender field from the props, then checks whether the sender equals the current user to decide bubble side and color.

Extra fields that are not content or timestamp become meta elements, either badges or captions. The function collects Option values with filter_map and chains. The rsx macro builds the Dioxus element tree; it is a macro that parses HTML-like syntax at compile time, and braces inside it embed Rust values. The row carries data attributes so tests and the browser can find rows. Clicking calls the sink with the open event, and role and tabindex are set only when the row is clickable through then_some.

The block ends with a return of a column container including the more button.

```mermaid
flowchart LR
A[row] --> B[sender check]
B --> C[bubble class]
A --> D[meta fields]
C --> E[rsx row]
D --> E
```

## The feed variant, first half
Lines: 725-900
The feed variant looks like a team chat feed. It reads many field names from the props: sender, sender label, avatar, reply count, repliers, reply event and a grouping window. Small closures text_at, sender_of and millis_of read values from a row. millis_of uses the question mark on options inside a closure that returns Option.

Rows are grouped with group_indices, and a divider pattern is pushed for each group label. Inside a group, every row checks whether it continues the previous one by calling feed_continues with the previous row's sender and time. Continuations skip the avatar and header and show only a hover timestamp in the gutter. Other rows show an avatar pattern and a header with name and time.

The meta fields are built like in the message variant, with one more rule that empty arrays count as empty. The replies block begins at the end of this part.

## The feed variant, second half
Lines: 901-1020
The replies block draws small avatars for the repliers and a button showing the reply label. Its click handler stops propagation and sends the reply event through the sink. This part shows move closures capturing owned clones so the handler can outlive the loop iteration.

The toolbar appears on hover and holds the icon-only actions plus an overflow menu built by overflow_items. Two layouts exist, one hidden on coarse pointers and one shown only there, through Tailwind media-query classes. The element is pushed into the elements vector with rsx and the whole feed returns inside a column container with the more button.

```mermaid
flowchart LR
A[feed row] --> B[gutter]
A --> C[header]
A --> D[replies]
A --> E[toolbar]
B --> F[row element]
C --> F
```

## The default list rows
Lines: 1022-1127
The default path maps every row to an element. If the pattern has a renderItem lambda, the row is drawn by calling lambda.apply with the row and index, and rendering the returned spec. In that case actions are split into primary ones, shown under the custom content, and the others, shown in a hover toolbar with a coarse pointer menu.

A transparent absolute button covers the row when it can be opened, so keyboard users can focus it. The early return inside the closure passed to map ends only that iteration's closure, producing the Element for this row. Rust closures return the value of their last expression or an explicit return.

## Standard row content
Lines: 1129-1386
When no lambda is given, the code builds each part separately: title text, avatar, icon box, overlines, compact icon, title element, badges, prose, body fields with a label and value, and progress bars. Each is an Option or a Vec of Element made with filter_map, which skips empty cells.

format_cell_text and relation_cell_text format the values, with options for relation lookups. Progress values accept Int or Number through a match with a return in the fallback arm. Then outer and inner classes are computed from the card or compact variant, and one rsx expression assembles everything. The if let blocks inside rsx render optional children only when present.

## The root, the renderer trait and tests
Lines: 1388-1571
The last part of the body adds an infinite scroll sentinel when infiniteScroll and loadMoreEvent are set, joins the root classes with cn and renders the root div, spreading shared_root_attrs into the element attributes. The helper relation_cell_text forwards to relation_cell_display in the renderer module.

DataListRenderer implements the trait DioxusPatternRenderer. pattern_name returns data-list, and render wraps DataListBody in rsx, cloning props, view and registry. A trait is a set of methods a type promises to provide, and the registry calls these through the trait.

The test module under cfg(test) checks the pure helpers: the quiet empty list, feed continuation rules, date parsing with offsets, day grouping order, reply counts and labels, and icon-only action labels. Each test has control assertions to show the opposite case.

The rest of the crate uses this file through the registry in the registry module, which registers the renderer by pattern name. Other renderers can create data-list specs, and this file in turn renders empty-state, button, menu, badge, avatar and typography patterns by name instead of importing them directly.
