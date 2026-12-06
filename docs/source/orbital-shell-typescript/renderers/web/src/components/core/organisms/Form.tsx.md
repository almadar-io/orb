## What this file is for
Lines: 1-95
Form is the form organism of the web renderer. The header says it is a container with submit and reset handling, and that it supports children based and schema based forms. It picks the right input for each field definition, including relations. It was extended for inspection forms: fields shown by conditions written as S expressions, hidden calculations that emit a GLOBAL_VARIABLE_SET event, violation triggers that emit VIOLATION_DETECTED, and nested collapsible sections.

The imports show the pieces it composes: the Input, Select, Textarea and Checkbox atoms, the RelationSelect, TagInput and UploadDropZone molecules, the event bus, the trait scope and paint hooks, and two kernel helpers, evaluateBindings and guardsHold, that run expressions in the kernel. SExpression is an alias of the core SExpr type.

FormEvaluationContext holds the form values, global variables, local variables and an entity bag. toEvalContext converts that context into the kernel's wire shape: it puts the values under the entity key with toWireValue and sets the state to active. The form never evaluates expressions itself; it hands them to the kernel through this wire context.

## Schema types
Lines: 96-345
HiddenCalculation, ViolationDefinition, ViolationTrigger, FormSection and FormTabDefinition are exported interfaces for the inspection form extensions. RelationConfig names the target entity, the display field and a cardinality. FormFieldValidation holds only an enum list, with a comment saying that is the only part ever read. SchemaField has many optional properties: name and field as aliases, label, type, inputType, placeholder, required, default value, options, values, labels, relation, min and max, pattern, validation, readonly, disabled and hint. SchemaFieldOverride lets a call site change display copy only, while types and requirements stay entity driven.

FormProps extends the HTML form attributes with onSubmit and the A11yProps keys removed, using Omit. A comment marks Form as the one exception to the no internal state rule for organisms, because it tracks field values. Props include entity, which may be a string, a schema object, a row or an array, a mode, fields, initial data, event names for submit and cancel typed with EventEmit and EventKey, relation data, field overrides, the inspection extensions, and an onFieldChange callback whose value is typed as ControlValue.

## Entity guards and input type helpers
Lines: 346-518
isOrbitalEntitySchema and isPlainEntityRow are type predicates that tell a schema descriptor from a row. Both check for a non null object that is not an array, and then whether it has a fields array. layoutStyles and gapStyles are lookup tables of Tailwind classes.

getEnumOptions returns select options from the first of three sources that has data: options, values with labels, or validation enum. determineInputType returns the explicit input type if set, then relation, array and select cases, and finally maps the declared field type with a switch: email, password, url, file, image, money as currency, numeric types as number, date, datetime as datetime-local, boolean as checkbox and text as text or textarea depending on max length. Two Sets name the unsigned and integer types, which later give a minimum of zero and a step of one.

usesClock24 asks Intl.DateTimeFormat for the hour cycle to tell whether a locale uses a 24 hour clock. DateTime24Field is a small component with a date box and a text box for HH:MM. It keeps both in state and calls onChange only when both are whole, using a regular expression to check the time.

```mermaid
flowchart LR
A[SchemaField] --> B[determineInputType]
B --> C[select]
B --> D[relation]
B --> E[number date text]
```

## Form component: state and data
Lines: 520-726
The Form function destructures its props. A long comment explains why initialData has no default of an empty object: a fresh object each render would change the dependency of a memo and cause an endless render loop with stuck inputs. The component reads hooks for the content surface, event bus, a pending action for the submit, translations and the locale.

normalizedInitialData is memoised on the entity and initial data. It merges a row passed as the entity with the explicit initial data, where the explicit one wins. It then collapses hydrated relation rows, objects or arrays of objects with an id, back to their ids with the toId helper, since forms edit ids. entityDerivedFields builds fields from a schema entity when none are given, using the in operator to read members that exist only on some union variants.

The boolean forms of the inspection props are normalized: a value of true from generated code becomes an empty object or array. State holds the form data, collapsed sections, a submit error, field errors and invalid field names. useId gives a unique prefix for DOM ids. validateField mirrors the browser's own constraint verdict for one field into an inline message, because the browser is the one source of field rules. A first render only block logs a debug mount message. evalContext is memoised from the form data and the outside context.

## Sync, calculations and violations
Lines: 728-845
One effect copies the normalized initial data into the form data whenever it changes and is not empty. A second effect watches a paint counter for the owning trait. When the trait paints the form again, the form drops typed values and errors and shows what was rendered, following the rule cited as EXEC-RENDER-4.

processCalculations runs when a field changes. It picks the calculations whose trigger fields include the changed field, evaluates all their expressions in one kernel call with evaluateBindings, and emits UI GLOBAL_VARIABLE_SET for each result. checkViolations does the same with guardsHold, and emits UI VIOLATION_DETECTED for each trigger whose condition holds. handleChange copies the form data, sets or deletes the field, updates state, revalidates a field that has an error, emits UI FIELD_CHANGED, calls onFieldChange, and runs both checks.

## Condition verdicts and sections
Lines: 847-897
conditionVerdicts is a memo that gathers every conditional field and section condition of the render into one list and calls guardsHold once. The comment says it decides all of them in one kernel crossing. The result is a Map from a key such as field plus the name to a boolean. isFieldVisible and isSectionVisible read from it, defaulting to visible. toggleSection updates a Set in state without mutating the old one.

## Submit and invalid handling
Lines: 899-1015
handleSubmit prevents the default and clears errors. A long comment explains why the data is merged: an edit form shows only editable fields, but the later persistence needs the row's id, so the initial data is spread first and the edited values win. Declared defaults also fill untouched fields. The payload is an object with a data field. The submit runs inside submitBusy.activate, which supplies a pending key that is sent with each emitted event, so the form stays busy until the dispatches settle. It emits UI plus the submit event and also the optional onSubmit name.

handleInvalid reacts to the browser's invalid events. Because the browser fires one per bad field synchronously, it schedules one microtask with queueMicrotask and collects all bad fields then, reading each field's validity object. It sets the field errors, the list of invalid names, and emits UI VALIDATION_FAILED with a summary. A ref always points to the latest handler, and an effect registers a capture phase listener on the form, since invalid events do not bubble. handleCancel emits the cancel event, UI CLOSE and the optional onCancel name.

```mermaid
sequenceDiagram
User->>Form: submit
Form->>Browser: constraint validation
Browser->>Form: invalid events
Form->>EventBus: UI VALIDATION_FAILED
Browser->>Form: valid submit
Form->>EventBus: UI submitEvent with data
```

## Rendering fields
Lines: 1017-1185
renderField is a useCallback. It resolves the field name, skips hidden fields, picks the input type, label and current value, and returns either a plain wrapper for checkbox and image fields, which carry their own label, or a FormField with label, hint and error. normalizedFields turns string fields into SchemaField objects, looking up type information in the entity schema, and then applies display copy overrides by field name. The override merge uses conditional object spreads so only defined keys replace the originals, and option labels are rewritten in both labels and options.

schemaFields maps and filters the normalized fields, with debug logging when enabled. sectionElements renders each visible section as a fieldset with a legend for screen readers and a header that toggles collapse when collapsible, using pressableProps to make the header keyboard friendly.

## The field input switch
Lines: 1187-1510
renderFieldInput is a nested function that chooses an input component by input type. commonProps holds the id, name, a data attribute used to find the element, the required flag, a disabled flag, placeholder and pattern. The switch covers checkbox, textarea, select, relation, array, number, currency, file, image, date, datetime, email, url, password and a default text case.

Relation fields with a many valued cardinality use a multiple Select, since a single RelationSelect would keep only the last pick; others use RelationSelect. Array fields use TagInput. Number fields convert the text to a Number or undefined, and add min and step from the type sets. File fields use UploadDropZone and read the file with FileReader as a data URL into a structured object. Image fields show a preview, a dropzone with a size limit, and a URL input. The datetime case uses DateTime24Field for 24 hour locales.

## The returned form and how it is used
Lines: 1512-1603
The component returns contentSurface.provide wrapping a form element. The form carries a data-pattern attribute, class names for layout and gap, a submit handler, and a blur handler that validates the field that lost focus. It shows a submit error alert, an alert listing invalid fields as link buttons that focus them, and an error alert from the error prop. It then renders sections, schema fields, any children, and the action buttons: a cancel button and a submit button with data-testid values made by actionTestId.

The form has a displayName. Modal and slot renderers elsewhere in the shell create it from render_ui output, and DetailPanel and other organisms are separate. This file does not show those callers.
