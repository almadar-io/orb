## What this file is for
Lines: 1-12
useFieldDraft keeps a local draft of a form field's value when the value is owned by a program that echoes edits back through events. Input, Select and Textarea call it. Without a draft, a keystroke would be sent as an event and the field would show the old value until the program answered.

echoKey is a small function that turns a value into a comparable string. An array becomes JSON text, using Array.isArray to narrow the union, and anything else is converted with String after nullish coalescing turns undefined into an empty string.

FieldPaintContext is created with React.createContext and holds an object or null. The comment says it carries the identity of the paint a field belongs to: the slot renderer supplies the node's props object, which is new each time the owning trait renders again and stable across other React re-renders. A context is a way to pass a value down the tree without props.

## The generic hook and its state
Lines: 13-22
useFieldDraft is generic over T, which extends a union of string, number, a readonly string array or undefined. A generic with a bound lets the function accept several value types while returning the same type it received. It takes the value and a declarative flag and returns an object with displayValue and a record function.

State holds the draft. Three refs keep mutable data that must not cause renders: a Set of pending echo keys, a boolean saying whether echoes have been seen, and the last key. The paint context is read with useContext.

## Reconciling the draft
Lines: 23-38
The effect does nothing when the field is not declarative. Otherwise it computes the key of the incoming value and whether it differs from the last one. If the key is in the pending set, the program is acknowledging an edit the user made: the key is removed, the echoes flag is set, and the draft is left alone.

The next comment cites a gap number and explains a second case. A trait that never echoes may repaint with the same bound value after resetting the field. If the value did not change and it is either undefined or echoes have been seen, the effect returns. Otherwise the value came from outside, so the pending set is cleared and the draft is replaced. The paint context is in the dependency list, so a fresh paint re-runs the check.

```mermaid
stateDiagram-v2
[*] --> Synced
Synced --> Editing : record
Editing --> Synced : echo acknowledged
Editing --> Synced : external value replaces draft
```

## record and the result
Lines: 40-47
record is memoized with useCallback and an empty dependency list. It adds the key of the new value to the pending set and sets the draft. The hook returns the draft when declarative and the raw value otherwise. Input, Select and Textarea in the atoms folder call record in their change handlers.
