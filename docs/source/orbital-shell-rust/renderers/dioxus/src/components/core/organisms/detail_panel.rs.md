## What this file is for
Lines: 1-60
This file is the native Dioxus renderer for the detail-panel pattern. It lives in the organisms folder of the Dioxus renderer crate inside the Rust shell. The shared pattern contract says what a detail-panel is, and this file turns that contract into Dioxus elements.

DetailPanelRenderer is a unit struct with an associated constant NAME set to detail-panel. The imports pull in the registry, the renderer helpers (pattern_spec, object_value, format_field_value and others), the Dioxus prelude, and the Value type with its accessor helpers from orbital_core.

Three string constants name internal events used for inline title editing. PROSE_VARS is a fixed-size array of thirteen pairs of CSS names and values, and MONTHS_LONG is an array of twelve month names. Arrays in Rust carry their length in the type, so a mistake in the count would not compile.

PanelProps derives Props, Clone and PartialEq, which Dioxus requires so it can compare props and skip needless re-renders. It holds the props Value, an optional entity, an owned view and a registry.

```mermaid
flowchart LR
A[DetailPanelRenderer] --> B[Panel]
B --> C[PanelProps]
B --> D[rich_value]
B --> E[pattern_spec]
```

## Spec builder helpers
Lines: 62-217
Small free functions build pattern specs, which are plain Value trees that the registry later renders. arr wraps a Vec of Values into a Value::Array using into, which converts the vector into the array's storage type. text and weighted call pattern_spec with a typography pattern name and a list of name and value pairs, so the file builds UI as data rather than building elements directly.

stack_class maps loose string options such as direction, gap, align and justify to utility class names. Each option uses a match on a string slice with a wildcard arm for the default. A match must be exhaustive, so the underscore arm makes the fallback explicit. The result is assembled with the format macro, which checks its arguments at compile time.

resolve_field normalizes a field declaration. It accepts either a bare string or an object with name or key, and uses the question mark operator on Option to return early with None. It clones the object map, inserts the name, and copies a header into a label when no label exists. slot_of decides which display slot a field belongs to from its variant and format, returning a static string. badge_variant and value_label look up declared colour and label maps and fall back to the raw value. prose_box builds a box spec whose style object comes from iterating PROSE_VARS, which shows a closure passed to map and the collect call turning an iterator into a Vec.

## Formatting values
Lines: 219-448
long_date turns a raw date string into text like January 5, 2026. It uses split_once with an array of separator characters, then a closure that is called immediately. Inside it, the question mark operator works on Option and on the result of parse via ok. The let-else form returns the raw text when parsing fails. With a time it builds a twelve-hour clock string. file_size picks B, KB or MB from a byte count.

rich_value is the main formatter. It takes a field, an optional value and optional relation options, and returns a Value, which is either plain text or a pattern spec. A let-else filters out null and returns a dash. The big match on the field type string covers image, url, markdown, code, html, date, money, relation, file, boolean, array, email and phone, and a default arm. One arm binds a name with the at pattern so that three date kinds share a branch and the code can tell them apart. The default arm checks whether the value is in a declared vocabulary and shows a badge if so.

```mermaid
flowchart LR
A[rich_value] --> B[format_field_value]
A --> C[long_date]
A --> D[file_size]
A --> E[badge]
A --> F[pattern_spec]
```

## The Panel component, data and sections
Lines: 450-660
Panel is a Dioxus function component, marked allow non_snake_case because component names are capitalized. It receives PanelProps and returns an Element. It creates a signal with use_signal for the title draft. A signal is a reactive cell that re-renders the component when set.

The function reads many options from props: look, slideOver, showActions, maxInlineActions and className. It picks the record from the entity, using the first item when the entity is an array, and falls back to initialData. Fields come either from a structured fields array or from fieldNames. Local closures find_field, label_for and rich capture the resolved list and the relations data by reference. This shows how closures borrow their environment.

Sections are built next. Declared sections map field names to label and value pairs. Otherwise the code splits fields by slot into Overview and Timeline sections, key figures and prose fields. A title can be derived from a field whose variant is h3 or h4. Empty sections are filtered out, and headings are shown only when more than one section remains. Actions are filtered with row_action_is_shown, and the close action is pulled out by position so the rest become inline buttons or overflow items.

## Title editing and early returns
Lines: 655-765
The overflow payloads are collected for actions past the inline limit. Then a Callback adapter wraps the outer event sink. Callback is Dioxus's cloneable function handle. The adapter uses move so it owns the values it captured. It handles the three internal title events: start editing seeds the draft, draft updates store the new text, and commit trims the draft, clears it, skips empty or unchanged titles and calls the real sink with the title and id.

Any other event passes through, and overflow menu clicks swap in the stored payload by looking up the event name. A cloned view gets the adapter as its sink, and r is a closure that renders a spec through the registry.

Three early returns follow. While isLoading is true the panel renders a skeleton, an error prop produces an error-state spec with a retry event, and a missing record with known fields produces an empty-state spec that uses translated text from the i18n module.

## Buttons, badges and header pieces
Lines: 767-900
action_button builds a button spec from an action. A navigatesTo action gets an href computed by logged_row_route, while others get an action event, and a payload from logged_row_payload. The title node is an input when a draft exists, a clickable box when editing is allowed, and plain text otherwise. Badges come from badge slot fields and from an optional status prop. The back button follows the same href or event rule as the action button. The avatar branch renders a given avatar node, or builds an avatar spec from avatarField or the profile look.

```mermaid
sequenceDiagram
participant U as User
participant A as adapter
participant S as sink
U->>A: TITLE_EDIT
U->>A: TITLE_COMMIT
A->>S: event and payload
```

## Overflow menu, figures and layout
Lines: 903-1085
Inline buttons come from take on the other actions, and the rest become overflow menu items with skip. Items that navigate get an href, or are disabled when no route resolves. The menu spec is built only when items exist, using the bool then method to produce an Option. The close button becomes a small ghost button with an x icon.

The node closure renders a value either through the registry for objects and arrays, or as text with a dash for empty values. Class strings are built through stack_class for the header, the identity block, the name block, the title row and the actions area. A slide-over panel gets sticky header classes.

The header is built with the rsx macro. rsx lets you write element trees with braces, and it supports if let and for loops inline. Figures are built as cards, one per key figure, each with a caption, a value and a progress bar for progress fields. The label, value and number come from format_field_value and is_numeric.

## Sections, totals and the final render
Lines: 1087-1293
sections_node renders each section as a grid with auto-fit columns, with optional icons and labels. prose_node renders long text fields with whitespace preserved. footer_node adds a divider and the rendered footer. totals_node is an immediately called closure returning Option, so it can use the question mark operator for early exit. It styles the last total line as a heavier row.

The ledger look orders sections, totals and figures one way, and every other look orders them another way. A profile look can show a cover image. The content element is assembled with rsx. When slideOver is false the content is wrapped in a card with shared_root_attrs spread onto the root. When slideOver is true the function returns a scrim div and a fixed dialog with role and aria attributes. The scrim click handler is a move closure that runs the close action, either navigating or calling the sink.

The file ends with the impl of the DioxusPatternRenderer trait for DetailPanelRenderer. A trait is a set of methods a type promises to provide. pattern_name returns NAME, and render picks the entity from props or the argument and mounts Panel with cloned props and an owned view. The trait and the registry are defined elsewhere. The registry in the crate looks up this renderer by its pattern name and calls render for every detail-panel in a program.
