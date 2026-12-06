## What this file is for
Lines: 1-31
This file defines FormSectionRenderer, the organism-tier Compose renderer that actually draws form fields, tracks their values, validates required ones and sends submit and cancel events. FormRenderer, in a sibling file, delegates to it. It has the usual props, Modifier and onEvent signature.

It reads initialData, an array of sections, and flat fields. All fields are the flat ones plus the fields of every section, joined with flatMap. Event names submitEvent and cancelEvent default to SAVE and CANCEL, with optional extra onSubmit and onCancel events. Flags isLoading, showSubmit and showCancel, plus relationsData, come next. A local function nameOf reads a field's name from name or field.

## Values, options and typing
Lines: 32-58
The values are a mutableStateMapOf from string to string, created inside remember keyed on initialData, so the map resets when the initial data changes. Each named field is seeded from the initial data's primitive text, or from a defaultValue. A mutable state map notifies Compose when an entry changes, so only the affected fields recompose. errors is a separate state holding a map from field name to message.

optionsOf builds a select's options from the field's options, relationsData, values or a validation enum, and turns plain strings into value and label objects using an optional labels map. typed converts the entered text into JSON by input type: checkbox and boolean become JSON booleans, number types become doubles when parseable, and everything else stays text. Text only is stored in state, and typing happens at submit time.

```mermaid
flowchart LR
A[initialData] --> B[values map]
C[field defaultValue] --> B
B --> D[typed JSON at submit]
```

## Submit and cancel
Lines: 59-81
submit first collects the required fields whose values are null or blank. When some are missing it sets errors to Required for each, using associateWith, and sends VALIDATION_FAILED with the submit event name and the missing names. Otherwise it clears the errors, copies the initial data into a mutable map, overlays every typed field value, wraps the result as data in a payload, and sends the submit event, and the onSubmit event when declared. cancel sends the cancel event, CLOSE and the optional onCancel event.

```mermaid
sequenceDiagram
User->>Save button: tap
Save button->>submit: check required
submit->>onEvent: VALIDATION_FAILED or SAVE
```

## Rendering fields
Lines: 82-133
renderField is a local composable function. It builds a label with a star for required fields, picks the input kind and works out whether the field is locked by loading, readonly or disabled. A when without a subject chooses the widget: AlmadarCheckbox for booleans, SelectRenderer for selects, enums and relations or anything with options, TextareaRenderer for text areas, and AlmadarInput for the rest, mapping email, password, url, tel and number kinds to input types. Each change writes the new text into the values map.

The main Column shows an optional title and error, then each section with its heading and fields, the flat fields, any child nodes, a spinner when loading, and a Cancel and Save row. The shell resolves this renderer by pattern name. AlmadarInput, SelectRenderer and eventEnvelope are defined elsewhere in the package.
