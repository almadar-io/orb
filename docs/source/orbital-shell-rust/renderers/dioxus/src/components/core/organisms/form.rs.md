## What this file is for
Lines: 1-90
This file is the Dioxus renderer for the form pattern. It sits in the organisms folder of the Dioxus renderer crate in the Rust shell. It reads a form declaration from props, builds a tree of pattern specs for the labels, inputs and buttons, and lets the registry render them. Form state lives in the component.

NEXT_FORM is a static AtomicUsize used to give each mounted form a unique number, so DOM ids do not collide. An atomic integer can be changed through a shared reference without a lock, and the Ordering argument says how strictly other threads must see the change. Four constants name internal events: CHANGE, TOGGLE, SUBMIT and CANCEL.

FormRenderer is a unit struct that implements DioxusPatternRenderer. Its render method mounts the FormBody component with cloned props, an owned view and the registry. FormBodyProps derives Props, Clone and PartialEq so Dioxus can compare props.

Small helpers follow. node wraps pattern_spec, list builds a Value array, and text builds a string Value from anything that implements AsRef of str, a generic bound that accepts both String and str. nonempty filters an empty string out of an Option. truthy and js_string mimic JavaScript truthiness and string conversion by matching on the Value enum.

```mermaid
flowchart LR
A[FormRenderer] --> B[FormBody]
B --> C[field_node]
B --> D[section_node]
C --> E[control_node]
```

## SchemaField and its parsing
Lines: 90-259
Relation is a small struct holding an optional entity name and cardinality. SchemaField holds everything the form needs to know about one field: name, label, type, input type, placeholder, required flag, default, options, values, labels, enum validation, relation, maximum, pattern and hint. It is pub(crate), so only the crate can see it, and it derives Clone.

SchemaField::parse reads a Value into Some of a field, returning None when no name or field key exists, using the question mark operator on an Option. It collects the labels object into a Vec of pairs with filter_map and collect, and builds the relation only when that value is an object. SchemaField::named builds a minimal string field. label_of finds a display label for a value, and enum_options builds the select options, preferring explicit options, then values, then the validation enum.

input_type chooses the control kind. A declared inputType wins, then relation, array, enum and select are checked, and finally a match on the lowercased type string maps email, password, url, file, image, money, numbers, dates and booleans. A long text field becomes a textarea when its maximum is above 200.

## Merging data and fields
Lines: 261-372
to_id reduces objects, or arrays of objects, to their id strings, which is how a relation value is stored in the form. initial_data merges the entity row and the caller's initialData into one ValueMap, and then normalizes every key except id with to_id. ValueMap is defined in orbital_core. The merge loops over an array of two Option values, flattened with into_iter and flatten so absent sources are skipped.

effective_fields decides which field declarations to use: declared fields, or else the fields of an entity schema. A bare string names a field and is looked up in the schema, falling back to SchemaField::named. The question mark inside filter_map's closure skips fields that fail to parse. apply_override then copies label, placeholder and hint from a matching entry in fieldOverrides. The function takes the field by value and returns it, which moves ownership in and out instead of mutating a borrow.

```mermaid
flowchart LR
A[initial_data] --> B[effective_fields]
B --> C[SchemaField parse]
B --> D[apply_override]
C --> E[input_type]
```

## Building the field controls
Lines: 374-709
FieldContext borrows data and relation values with a lifetime parameter named a, so it can hold references to the form's state without copying it. change_event builds an event name like form:change:text:fieldname, which the form sink later parses. hint_node, upload_node and input_node build specs for helper text, a drop zone and an input.

control_node is a large match on the input type string. It builds specs for checkbox, textarea, select, relation, array, number, currency, file, image and the plain text-like kinds. The relation arm decides between a multi-select and a single relation-select from the cardinality. The array arm turns the current value into tags. The currency arm builds a number input and then adds a leftIcon with as_object_mut. The image arm stacks a preview, an upload zone and a URL input.

field_node assembles one field: it takes the current value from the data, then the field default, then an empty string, builds a DOM id from the form number and field name, and wraps label, control and hint in vertical stacks. Checkbox and image fields lay themselves out differently.

## Sections and change payloads
Lines: 711-830
section_node builds a bordered group with a title header. A collapsible section gets button role, tabindex, aria-expanded and a toggle action, plus a chevron icon that rotates when collapsed. Its fields are shown only when it is not collapsed, which keeps hidden controls out of the tree.

payload_value pulls the value or checked entry out of an event payload. changed_value returns Option of Option of Value, a nested option with two meanings: the outer None means ignore the event, and an inner None means remove the field. The mode string selects text, number, checked, relation or list handling, and an empty number entry clears the field.

## The FormBody component, state and sink
Lines: 832-912
FormBody is the component. It takes a unique id with use_hook and a fetch_add, keeps the form data in a signal, and the set of collapsed section ids in another. A shared Rc of RefCell remembers the last initial data, so that when the incoming initial data changes the signal is reset. RefCell moves borrow checking to run time.

form_sink is a Callback built with a move closure. For events that start with the change prefix it uses strip_prefix and split_once to read the mode and name, applies changed_value, updates the data, and sends a FIELD_CHANGED event with the field id, value and all form values to the outer sink. A toggle event adds or removes a section id. A submit event merges the initial data and the current data and sends the submit event, and also the optional onSubmit event, with a data payload. A cancel event sends the cancel event, then CLOSE, then any onCancel event. The view is then bound to this sink with for_source.

```mermaid
sequenceDiagram
participant F as Field
participant S as form_sink
participant D as data signal
participant O as Outer sink
F->>S: form:change
S->>D: set next
S->>O: FIELD_CHANGED
F->>S: form:submit
S->>O: submit event
```

## Layout, surface and actions
Lines: 914-1061
Layout and gap options map through match expressions to class names. Surface painting uses Dioxus context: try_use_context checks whether a surrounding card already painted a surface, and provide_context, called once in use_hook, tells children this form did. That prevents nested surfaces.

A FieldContext is made over a snapshot of the data. Leading specs hold an error alert and the declared sections. Field nodes are made for every effective field. Cancel shows by default only when fields were declared, and submit shows unless turned off. Buttons are built as specs and placed in a sticky horizontal stack at the bottom, with labels from props or from the i18n helper. child_patterns collects any slot children from the view.

## Final markup and crate use
Lines: 1063-1077
The final rsx builds a form element with a data-pattern attribute and an onsubmit handler that prevents the default browser submit and calls the sink instead. It renders the leading specs, the field specs, any slot children with render_child, and the actions, all through the registry with the form-aware view.

The sibling form_section file reuses this renderer, and the registry registers it under the form name. The wider crate depends on initial_data, which is pub(crate), from other files that need the same initial values.
