## What this file is for
Lines: 1-54

This file defines PropertyInspector, a Storybook-style panel that builds one editing control per declared config field of a trait. It sits in the web renderer's molecules folder and ties together other molecules: FormSection, IconPicker, AssetPicker, JsonTreeEditor and NodeSlotEditor, plus the Switch, Select, Input and Button atoms.

The long doc comment explains the dispatch. Each field type picks a control: icon to IconPicker, asset to AssetPicker, boolean to a Switch, a string with allowed values to a Select, a number to a numeric input, and a plain string to a text input. Non-scalar fields get a tree editor or a read-only note. Fields group and collapse by tier. The component is controlled and emits onChange with a field name and a value, and text and number inputs commit on blur.

The types come from the core package: DeclaredTraitConfig is the schema, TraitConfig holds the override values, TraitConfigValue is the value union, and AssetCatalog and Asset describe images. isSecretConfigType is a runtime function from core. PropertyInspectorProps extends DisplayStateProps from the organisms types file and adds config, values, onChange, onReset, title, assets and tiers.

## Tiers and small helpers
Lines: 55-71

TIER_ORDER lists tier names in display order, and TIER_LABEL_KEYS maps each tier to a translation key. currentValue returns the override when it is not undefined, and otherwise the declared default.

## Text controls and type guards
Lines: 72-125

TextLikeControl is a private function component. It keeps a local draft string in useState, initialized from the value, and a useEffect resets the draft when the incoming value changes. commit parses the draft: for numeric fields an empty text becomes zero and NaN becomes zero, otherwise it passes the string. The Input commits on blur and on Enter, and its inputType is password for secrets, number or text. This draft pattern avoids calling the host on every keystroke.

SCALAR_TYPES is a Set of names. isTraitConfigObject is a type guard returning v is Record of string to TraitConfigValue, true for non-null, non-array objects. isAssetObject narrows further by checking for a url string, and its return type is an intersection of Asset and a record.

```mermaid
sequenceDiagram
Input->>commit: onBlur
Input->>commit: Enter key
commit->>onCommit: field and value
```

## FieldControl
Lines: 126-223

FieldControl is exported, and NodeSlotEditor imports it from this file, so the two files depend on each other. It takes a name, a declaration, a value, onChange and optional assets. The variable control is declared with let and assigned inside a long if and else chain that dispatches on decl.type.

The order matters. Icon and asset types use pickers. The Asset type is a whole struct, so the picker changes only the url while the other fields are kept by spreading the current object, then overriding url. Booleans use a Switch with checked set by strict comparison with true. A string with a non-empty values list becomes a Select. A number or string uses TextLikeControl, secrets use the password form, events use plain text. A node type uses NodeSlotEditor. A type that starts with a bracket or a value that is an array uses JsonTreeEditor. Objects, map types, and unknown types holding an object also use the tree editor. Anything else shows a read-only caption telling the user to edit in source.

The result is a VStack with a label, the control and the description.

```mermaid
flowchart LR
A[FieldControl] --> B[IconPicker]
A --> C[AssetPicker]
A --> D[TextLikeControl]
A --> E[NodeSlotEditor]
A --> F[JsonTreeEditor]
A --> G[Switch]
```

## The panel and how it is used
Lines: 224-289

PropertyInspector filters the entries of config by the allowed tiers, where a field with no tier counts as presentation. It groups the fields in a Map from tier to a list of name and declaration tuples, using get with the nullish operator to create a list when missing. The tier list is sorted by the index in TIER_ORDER, with unknown tiers pushed to the end by a value of 99.

The render shows a header with the title and a reset Button when onReset exists, a message when there are no fields, and a collapsible FormSection per tier that starts collapsed for every tier except presentation. Each field is a FieldControl whose value comes from currentValue, using optional chaining on values.

PropertyInspector and FieldControl are the exports. NodeSlotEditor reuses FieldControl, and the callers of the inspector are defined elsewhere.
