## What this file is for
Lines: 1-36
This file renders the option-constraint-group pattern, a set of choices where the program says how many may be picked: one, or between a minimum and a maximum. It sits among the molecule renderers and builds radios or checkboxes through the registry.

OptionConstraintGroupRenderer is a unit struct, and OptionConstraintGroupProps carries the props, an owned view and the registry. TOGGLE is a string constant used as a prefix for internal event names. Two private types model the data: Constraint is an enum with a Single variant holding a required flag and a Multi variant holding optional min and max, and Choice is a struct with id, label, price delta, disabled and out of stock fields. An enum lets one value be exactly one of several shapes, and match must handle each.

```mermaid
classDiagram
Constraint <|-- Single
Constraint <|-- Multi
Choice --> Constraint : checked by
```

## Constraint, hint and validation
Lines: 37-90
constraint reads the constraint object. It uses let else to return a default Single with required false when the field is not an object, then picks Multi when type is multi. Numbers are cast with as i64 inside map on Option.

hint returns the helper text. It matches on the enum, and for Multi it matches on a tuple of the two filtered bounds. Guards such as if min equals max pick the exact wording, so patterns can be refined with conditions. validate takes a slice of selected ids and returns Option<String>, None meaning valid. Single complains if required and empty, or if more than one is selected. Multi reports how many more to pick or how many to remove.

## Choices and the main component
Lines: 91-147
choices walks the options array with and_then and map, builds a Vec<Choice>, and ends with unwrap_or_default to return an empty Vec if anything is missing. price_delta formats a signed dollar amount with two decimals.

The component reads group id, title, description, size, the selected ids and the change event. It computes the hint, the error, a radio group name, and an aria-describedby string by putting two Options into an array, flattening away the Nones, dropping empty text, and joining with spaces. The matches macro tests the enum shape without binding fields.

## The relay sink
Lines: 148-185
relay is an EventSink built with Callback::new. It receives events from the radio or checkbox controls. Names that do not start with the TOGGLE prefix are ignored, using strip_prefix with let else. For a single choice the next selection is just the clicked id, or empty when unchecked. For multi it adds the id unless already present, or filters it out. It then sends the change event with the new selected array to the real sink. view.for_source builds a new view whose sink is the relay, so controls rendered with it talk to this closure instead of the program.

```mermaid
sequenceDiagram
participant C as control
participant R as relay
participant S as sink
C->>R: toggle event
R->>R: compute next
R->>S: changeEvent selected
```

## The rsx and the renderer
Lines: 186-301
The code builds typography specs for title, hint, description and error. The rsx makes a fieldset, a header row, and a label for each option with a radio or checkbox spec, the text, a price and an out of stock tag. The control is drawn with relay_view and the text with the normal view. An error appears in a div with role alert. The impl of DioxusPatternRenderer names the pattern option-constraint-group and wraps the component.

## How the crate uses it
Lines: 301-301
The registry maps the pattern name to this renderer. EventSink and the spec helpers come from the renderer module, and the radio and checkbox renderers are defined in other files.
