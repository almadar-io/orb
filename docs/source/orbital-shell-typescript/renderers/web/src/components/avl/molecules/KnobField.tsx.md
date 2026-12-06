## What this file is for
Lines: 1-28

This file defines KnobField, the editor for one factory knob, which the header explains is a DomainQuestion derived by the core package from the knob's declared type. One editor serves every place a behavior's config is set: the build questionnaire and the inspector's Settings. Structured knobs such as listOfObjects, objectForm, tagList and fieldList produce native array or object values.

It is in the avl molecules folder of the web renderer. The imports bring in the types DomainQuestion, DomainQuestionAnswer, EntityField and FactoryParamValue and the function isTypeVariable from the core package, plus Accordion, FormField, TagInput and many form controls from the renderer core. All of them are defined elsewhere.

## Narrowing helpers
Lines: 29-70

DomainQuestionAnswer is a wide union type, so each widget needs a narrow view of its value. Six small functions do this in one place. asString returns the value when typeof says it is a string, else an empty string. asNumberInput returns a finite number or the empty string, because a number input uses empty for no value. asBoolean returns true only for the value true. asStringArray returns an empty array unless the value is an array and then filters it with a type predicate: the callback has a return type written x is string, which tells TypeScript that the filtered array holds strings. asObjectArray does the same for plain objects, rejecting null and arrays, since typeof null is object. asObject returns the value after a check and a type assertion, or an empty object. The assertion is needed because the checks cannot prove the exact record type.

## Widgets for an entity field
Lines: 72-202

EntityFieldInput takes a field, a value and an onChange. It is a chain of if statements on field.type that each return a widget: a Select for an enum, a Switch for a boolean, a number Input that parses with parseFloat and sends an empty string for invalid input, a date input whose type depends on the field type, a nested array editor when the field has items, an object form when it has properties and, at the end, a string Input as a default for string, relation and unrecognized types. The early return pattern replaces a switch because some conditions test two values.

ObjectFormEditor takes a schema record and a value. useMemo turns the schema into entries. Each entry renders a FormField with a label, required flag and hint, around an EntityFieldInput. Changing a field calls onChange with a new object made by spreading the old value and setting the key through a computed property name. EntityFieldInput and ObjectFormEditor call each other, so the editor handles nested forms to any depth.

```mermaid
flowchart LR
A[ObjectFormEditor] --> B[EntityFieldInput]
B --> C[NestedArrayEditor]
B --> A
C --> D[ListOfObjectsEditor]
D --> A
```

## List editors
Lines: 204-407

ListOfObjectsEditor shows each element as an Accordion item with the form and a Remove button, plus an Add button that appends an empty object. useCallback keeps the handlers stable between renders. handleRemove copies the array with slice and uses splice on the copy, and updateAt replaces an element on a copy, so the incoming prop is never changed.

NestedArrayEditor decides by the item schema: an object with properties goes to ListOfObjectsEditor after filtering the objects with a type predicate, and a primitive array goes to a TagInput of strings.

FIELD_TYPE_OPTIONS lists seven field types. FieldListEditor edits a list of EntityField values with a name Input and a type Select per item. A new field starts with name empty and type string, written with an assertion to EntityField. When the type changes it calls fieldOfType, defined later, to get the right partial value.

## Choices and field multiselect
Lines: 409-564

EnumRadio shows Radio buttons for a closed set of suggested values and an Other option. With no suggestions it shows a plain input. isOther is true when the value is set but not in the suggested list. The other text appears in an extra Input. Selecting Other sets an empty string so the user can type.

EntityFieldMultiselect serves the case where the question's mutation template is set-orbital-entity-fields. It reads field candidates and descriptions from the question. asEntityFieldArray filters an answer down to objects with a string name and type. useMemo builds a Set of the selected names, the known fields still selected and the names of custom fields. handleToggle adds or removes a candidate. handleCustomFieldNamesChange keeps the known fields and rebuilds the custom ones as string typed fields from non empty names. The result is a checkbox per suggestion with a description and a TagInput for extra names.

## fieldOfType and the main switch
Lines: 566-735

fieldOfType returns a partial EntityField for a new type. Its comment says one object over the whole tag union exceeds TypeScript's limit for discriminated assignability, so each kind returns its own literal. The tuple case adds an empty properties object. The default branch checks isTypeVariable and returns the same value in both paths.

KnobField is the exported function. It reads the suggested answers and uses a switch on question.inputType. Boolean gives a Switch. Number gives a number Input. Multiselect gives the entity field multiselect when the template and candidates match, otherwise a checkbox per option, toggled by filtering or appending. TagList gives a TagInput. Enum and persistence share the EnumRadio case. ListOfObjects, ObjectForm and FieldList give their editors, with a muted message if the needed schema is missing. The last cases, urlPath and text, fall into the default, which is a text Input. Stacked case labels share one body.

## How the crate uses it
Lines: 593-597

KnobFieldProps and the function are exported. KnobSettingRow in the same folder renders KnobField, as its imports show. Other callers, such as the build questionnaire the header mentions, are defined elsewhere.
