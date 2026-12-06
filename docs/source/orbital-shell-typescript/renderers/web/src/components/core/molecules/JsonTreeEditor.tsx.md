## What this file is for
Lines: 1-71

JsonTreeEditor is a React molecule in the web renderer of the TypeScript shell. It edits a JSON like value as a tree: objects and arrays can be opened and closed, rows can be added and removed, keys renamed, and each value's type changed. A read only mode turns it into a viewer. The value type comes from the core package as TraitConfigValue, a type for the configuration values of traits, and this file aliases it to the short name V.

The file begins with small type tools. Kind is a union of six value kinds. isObj and isArr are type guard functions: their return type, written v is TraitConfigObject, tells the compiler that a true result narrows the value. kindOf uses them in order to classify a value as null, array, object, number, boolean or string. TYPE_LABEL_KEY is a Partial Record of translation keys, TYPE_LABEL_SYMBOL is a Record of symbols for the container kinds, and typeLabel returns a symbol or a translated word. KIND_OPTIONS lists the choices of type a row can switch to.

emptyOf returns a blank value for a kind using a switch. templateFrom builds a new array element shaped like the first existing one: an object gets the same keys with blank nested values, so a demo array stays representative.

```mermaid
flowchart LR
A[Value] --> B[kindOf]
B --> C[Scalar control]
B --> D[Container node]
```

## Scalar and kind controls
Lines: 72-133

ScalarControl edits a leaf value. A boolean becomes a Switch that reports at once. Other values are edited through a draft string kept in useState and synced from the value by a useEffect, so an outside change replaces the draft. Commit runs on blur or Enter. A numeric value is parsed with Number and falls back to zero for an empty or invalid string, so the type of the value does not change by accident. This code calls a hook after an early return for the boolean case, which breaks the usual rule that hooks run in the same order on every render, though the value's type rarely changes at one place.

KindSelect is a plain select element listing the kinds with translated labels. It casts the chosen string to Kind, and shows the string type for a null value.

## The recursive node and row
Lines: 134-245

ValueNode is the recursive entry. A container kind is handed to ContainerNode. A scalar in read only mode is shown as text, and otherwise as a ScalarControl. The pair ValueNode and ContainerNode call each other, which is mutual recursion, and function declarations are hoisted so the order in the file does not matter.

Row draws one line of a container: a type label or selector, then the key or index, then the value control, then a remove button. In read only mode the type and key are shown as text. For an array item the index is shown. Otherwise the key is an Input with its own draft state that renames the key on blur or Enter when it changed. A container value is drawn below the row, indented, and a scalar is drawn inline.

## Containers and editing operations
Lines: 246-354

ContainerNode holds an open state, which starts open for the first two levels. It builds a list of entries, with the index as a string key for arrays and Object.entries for objects. The edits never change the old value. setObjValue spreads the object into a new one with a computed key, renameKey and removeObjKey rebuild the object in a loop, preserving order, and the array versions copy the array or filter it. Changing a type replaces the value with the blank of the new kind. add appends a templated element to an array, or adds an object key named key, key1, key2 and so on, using a while loop and the in operator to find a free name.

A summary string uses one of four translation keys, depending on array or object and whether the count is one. The header button toggles the container open and closed. Open containers list a Row for each entry, with the index or key as the React key, and an add button when not read only. Each callback passed to a row decides by the array flag whether to treat the key as an index.

```mermaid
flowchart LR
A[ContainerNode] --> B[Row]
B --> C[ValueNode]
C --> A
```

## The exported component
Lines: 355-374

JsonTreeEditorProps has a value, a required onChange, a className and a readonly flag. JsonTreeEditor is the only export. It replaces a missing value with an empty string and renders a bordered, horizontally scrolling box holding the root ValueNode at depth zero.

Settings and trait configuration screens in the renderer use this editor to edit free form configuration. The core types, the atoms and the translation hook are defined elsewhere.
