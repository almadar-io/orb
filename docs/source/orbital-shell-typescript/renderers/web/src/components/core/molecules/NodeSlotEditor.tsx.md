## What this file is for
Lines: 1-26

This file defines NodeSlotEditor, an editor for a config slot whose value is a render-ui pattern, such as a children, hud or debugPanel slot. It sits in the web renderer's molecules folder and is used in the property editing tools. It reuses JsonTreeEditor and FieldControl from sibling files, the pattern registry from lib/pattern-resolver, and Select, VStack and Typography atoms.

The imports bring in TraitConfigValue, TraitConfigObject and ConfigFieldDeclaration from the core package as types. isObj is a type guard: its return type v is TraitConfigObject tells the compiler that when the function returns true, the argument has that type. It checks for a non-null object that is not an array.

normalize turns a slot value into three parts: the pattern type string, the remaining props, and wasArray, which records whether the value was an array. A slot may be an array of one pattern, a bare object or nothing. It takes the first array element, reads the type with a typeof check, and copies every other key into a props record.

## The props interface
Lines: 27-41

NodeSlotEditorProps has value, which may be undefined, an onChange callback that receives the next value, and an optional className. Controlled components like this keep no copy of the value; the parent owns it and the editor reports changes upward. The doc comment on the component explains it picks the pattern type from the known-pattern registry and edits that pattern's props as a tree.

## The component body
Lines: 42-107

NodeSlotEditor calls normalize on each render. useMemo computes the sorted list of known pattern names once, with an empty dependency array, and a try and catch returns an empty list if the registry throws. The options array adds a none entry first, using the translate function t.

emit is the single path for changes. With an empty type it reports an empty array or object, matching the old shape. Otherwise it builds a pattern object with the type and props spread together, and reports an array when the original was an array or undefined, or a bare object when not, so the slot keeps its shape.

schemaEntries maps a pattern definition's propsSchema into ConfigFieldDeclaration entries. Object.entries gives key and value pairs, and map turns each into a tuple. The first allowed type is used, an enum list is added only when it is not empty with a conditional spread, and the prop name becomes the label. If the pattern has no schema, the list is empty.

The JSX shows a Select for the type. When a type is chosen, it shows typed FieldControl rows if a schema exists, and each change calls emit with the field replaced via an object spread. Without a schema it falls back to JsonTreeEditor, and the result is accepted only if isObj passes.

```mermaid
flowchart LR
A[normalize] --> B[Select]
A --> C[FieldControl]
A --> D[JsonTreeEditor]
B --> E[emit]
C --> E
D --> E
```

The component is exported by name. The imports show a relationship with a sibling: PropertyInspector exports FieldControl, which this file reuses, so the two form a pair for editing trait configuration. Which editor mounts NodeSlotEditor is defined elsewhere.

```mermaid
sequenceDiagram
Select->>emit: onValueChange
FieldControl->>emit: onChange
emit->>onChange: next pattern
```
