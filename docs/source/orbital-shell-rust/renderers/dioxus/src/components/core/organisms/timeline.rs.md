## What this file is for
Lines: 1-70
This file is the native Dioxus body for the timeline pattern, ported from the web Timeline.tsx according to its doc comment. It sits among the organisms of the Dioxus renderer in the Rust shell. It turns a list of events into a vertical track of icons and text.

TimelineRenderer is a unit struct with an associated NAME constant. Item is a plain struct holding an id, a title and optional description, date and status, and a list of tags. It has no derives because it is only used inside one render call.

The builders node, typo and stack wrap pattern_spec. node adds children only when there are some. typo builds a typography spec with optional colour, weight and class. text_of converts string, integer, float and boolean values to text with a match on Option of Value, and truthy_text additionally drops empty, zero and false strings.

```mermaid
flowchart LR
A[TimelineRenderer] --> B[parse_items]
B --> C[Item]
A --> D[status_style]
A --> E[format_date]
```

## Dates, looks and status styles
Lines: 72-108
MONTHS is a fixed array of twelve short names. format_date takes the first ten characters with get, which returns None instead of panicking when the text is too short or cuts a character. A closure with the question mark operator parses year, month and day, requires that anything after the tenth character start with the letter T, and checks the month range with contains and then_some. The function returns the original text when parsing fails, through unwrap_or_else.

look_class maps a look name to class strings. status_style returns a tuple of three static strings for a status: the colour name, a line background class and an icon name. A tuple return is a quick way to hand back several values without a new type.

## Reading the items
Lines: 110-185
parse_items returns a Vec of Item. When the items prop exists it maps each row with text_of. Otherwise it reads field names from titleField, descriptionField, dateField and statusField, and uses get_entity_rows_from with the view's entities to find the rows. An id falls back to the row index, and a missing status falls back to pending. The map with enumerate and collect produces the Vec. as_deref turns an Option of String into an Option of str so that the field names can be borrowed without cloning.

item_row converts an Item back to an object Value, adding optional fields only when they exist. It is the payload that action buttons send.

## Rendering states
Lines: 187-249
The DioxusPatternRenderer impl names the pattern timeline. The render method reads the class name and defines wrap, a closure that puts a spec in a box. It returns early with a skeleton while loading, with an error-state when an error message exists, and with an empty-state when there are no items. Translated text comes from the i18n module. Each early return is a spec rendered through the registry.

## Building each row
Lines: 251-400
For each item the code picks colour, line and icon from the status. The track holds an icon, and a thin vertical line below it unless the item is last. The heading holds the title and an optional formatted date in a spread hstack. The content adds a description, tag badges, and optional action buttons.

Each action button is a ghost button with the label, the event, and a payload object holding the row. Each row is an hstack with a fixed-width track column and a content column, with a data-entity-id attribute carrying the id. The last row has no bottom padding. The mapped rows are collected into a Vec of Value.

```mermaid
flowchart LR
A[Item] --> B[track icon and line]
A --> C[heading and date]
A --> D[description and tags]
A --> E[action buttons]
```

## Final assembly
Lines: 402-432
The body starts with an optional title in h5, followed by a vstack of the rows whose class comes from look_class. The outer box has surface-content classes unless the surface prop turns them off, and it is built with cn. The spec is rendered through the registry. The crate's registry finds this renderer by its pattern name, and every pattern it names is defined elsewhere.
