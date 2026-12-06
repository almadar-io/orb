## What this file is for
Lines: 1-54
This file draws the form section organism for the iOS shell's SwiftUI renderers: a form with fields, collapsible sections, validation and submit and cancel buttons. The form renderer in a sibling file reuses it. The tier comment says organisms are List, Form or ScrollView fragments.

FormSectionOrganismView is a View struct with props, onEvent and the theme from the environment. It has four State values: values, a dictionary of field values, errors, a dictionary of messages by field name, missing, a list of labels for the summary, and collapsed, a set of folded section ids. A custom init seeds values from a private static function seed.

seed merges the entity row, when it is a single dictionary and not an array, with initialData, then normalises each value through collapse, except the id key. collapse reduces relation objects to their id, and lists of objects to lists of ids. fields applies fieldOverrides, replacing only the label, placeholder and hint of a field.

```mermaid
flowchart LR
A[entity] --> B[seed]
C[initialData] --> B
B --> D[values]
```

## The body
Lines: 56-86
body builds a VStack with an optional title, an error alert summarising missing fields (using string interpolation to pluralise), an alert for an error text, each section, then the flat fields in a vertical stack or an AtomFlowLayout depending on the layout prop, any extra children, and the actions row. onChange watches the seed and replaces values when the incoming data changes and is not empty. The flat property is a ViewBuilder that loops over fields with ForEach.

## Sections and actions
Lines: 88-141
section draws one titled group. When collapsible it uses a button that toggles the id in the collapsed set, with an accessibility value of collapsed or expanded. Otherwise the title is plain text. If not folded, the entries are drawn by control.

actions builds the buttons row. Cancel is shown by default when fields exist, and Save is shown unless showSubmit is false. Their closures call cancel and submit.

```mermaid
stateDiagram-v2
[*] --> Editing
Editing --> Invalid : submit with problems
Invalid --> Editing : change field
Editing --> Submitted : submit valid
Editing --> Cancelled : cancel
```

## Choosing a control for each field
Lines: 143-265
enumOptions turns options, or labelled values, or a validation enum list into value and label dictionaries. inputType decides the control kind: an explicit inputType, then relation, array, select, and then a switch on the lowercased type string mapping email, password, url, file, image, money, numbers, dates and booleans, and a text area for long text.

current, set and typed are helpers: current falls back to a default value or an empty string, set updates values and clears that field's error, and typed digs the new value out of the event envelope.

control is a ViewBuilder with a switch on the kind. A checkbox uses CheckboxRenderer. Select and relation use SelectRenderer, with many valued relations as multiple selection. Arrays use TagInputRenderer. Files draw nothing. The default case uses InputRenderer, with an optional image preview, and for numbers parses the text, storing an Int when the number is whole and a Double otherwise, or removing the value when it does not parse. The dictionary merging method with uniquingKeysWith resolves key clashes in favour of the new value.

```mermaid
flowchart LR
A[field] --> B[inputType]
B --> C[Checkbox]
B --> D[Select]
B --> E[TagInput]
B --> F[Input]
```

## Validation and submission
Lines: 267-318
allFields combines plain fields with the fields of sections. problem returns an optional message for one field. A required field that is empty gives This field is required. Numbers are checked against min and max, strings by length and by a regular expression pattern wrapped in a non-capturing group and anchored, which is matched with range(of:options:) and the regularExpression option.

submit collects all problems into a dictionary and an ordered label list, stores them in State, and, when any exist, sends VALIDATION_FAILED with the missing names, messages and a summary, then returns. Otherwise it merges the seed with the edited values and sends the submit event with a data payload, and also an onSubmit event when one is declared. cancel sends the cancel event and the optional onCancel event. eventEnvelope is defined elsewhere.

```mermaid
sequenceDiagram
participant User
participant Form
participant Runtime
User->>Form: submit
Form->>Form: problem per field
Form->>Runtime: VALIDATION_FAILED or submit event
```

## How the rest of the crate uses it
Lines: 320-327
FormSectionRenderer is a ViewBuilder function returning AnyView. The sibling form.swift file builds this same view with default event names, so both patterns share one implementation.
