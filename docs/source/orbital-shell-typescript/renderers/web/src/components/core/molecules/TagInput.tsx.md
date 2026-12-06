## What this file is for
Lines: 1-35

This file defines TagInput, a chip editor for a list of strings. The user types in an input and presses Enter to commit a value, and each committed value shows as a removable Badge. Backspace on an empty input removes the last chip, and a unique flag, on by default, rejects duplicates. It sits in the web renderer's molecules folder and uses the Input, Badge, Typography, HStack and VStack atoms. The header says the studio questionnaire uses it for list-of-strings config knobs that have no fixed set of values.

The header also states the event contract: UI:{addEvent} with the tag and the new list when a chip is added, and UI:{removeEvent} with the tag, index and new list when one is removed. The onChange callback remains as the direct contract for non-trait callers.

## Props
Lines: 36-62

TagInputProps extends A11yProps. The value is a ReadonlyArray of strings, which tells callers that the component never mutates what it receives. It has onChange, placeholder, disabled, a chip variant typed BadgeVariant, unique, helperText and className, plus addEvent and removeEvent, each typed EventEmit with a payload shape. The payload types use plain string arrays, while the value prop is readonly, so the code builds fresh arrays when it emits.

```mermaid
classDiagram
TagInputProps <|-- A11yProps
TagInputProps --> BadgeVariant : variant
TagInputProps --> EventEmit : addEvent
```

## Committing and removing
Lines: 63-126

TagInput is a React.FC. It keeps the text being typed in a draft state, and reads the event bus and translation.

commit is a useCallback. It trims the draft and returns on an empty string. With unique on, a tag already in the list clears the draft and returns without calling anything. Otherwise it builds the next list with a spread, calls onChange, emits the add event with the tag and the list, and clears the draft. The dependency list names every outside value the callback reads.

removeAt does nothing when disabled. It copies the list with slice, removes the item with splice, which changes only the copy, calls onChange and emits the remove event with the tag, index and the new list. Copying before mutating keeps the incoming prop untouched.

handleKeyDown ignores keys when disabled. Enter prevents the default form behavior and commits. Backspace with an empty draft and at least one tag removes the last chip.

```mermaid
stateDiagram-v2
[*] --> draft : typing
draft --> commit : Enter
commit --> draft : setDraft empty
draft --> removeAt : Backspace on empty
removeAt --> draft : onChange
```

## Rendering and the crate
Lines: 127-162

The root is a VStack. When there are tags, a wrapping HStack maps them into Badge elements. The key joins the tag and its index, since duplicates are possible when unique is false. Each Badge gets an onRemove callback unless disabled, and a translated remove label that includes the tag text for screen readers. Below is the Input, controlled by the draft, with a cast of the event target to HTMLInputElement to read its value, and an optional helper text caption.

The conditional parts use a ternary that gives null, which React renders as nothing. TagInput is exported by name with a displayName. The studio questionnaire that uses it is defined elsewhere.

```mermaid
flowchart TD
A[VStack] --> B[Badge]
A --> C[Input]
A --> D[Typography]
B --> E[removeAt]
C --> F[handleKeyDown]
```
