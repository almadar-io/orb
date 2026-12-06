## What this file is for
Lines: 1-35
This file supports an editable CodeBlock component that can show suggested edits. It defines the suggestion type and the helper singleChange, which finds the one span that differs between two strings.

CodeSuggestion is an interface with from, to and text, where from and to are JavaScript string indices and the edit replaces the range from inclusive to to exclusive. An optional why field explains the edit. CodeChange has the same three fields and describes what the author typed.

singleChange returns null when the strings are equal. Otherwise it scans forward while characters match to find the start, then scans backward from both ends while characters match to find the end, and returns the edit on prev. The return type CodeChange or null makes the no-change case explicit, and callers must handle it.

```mermaid
flowchart LR
A[prev and next] --> B[singleChange]
B --> C[CodeChange]
```

## Keeping suggestions true while typing
Lines: 36-56
remapSuggestions carries suggestions across an edit. It computes delta, the change in length, and builds a new array. A suggestion that is an insertion at the caret, where the author types the same text the suggestion proposes, is shrunk to the remaining text. Suggestions wholly before the edit are shifted by delta; those wholly after are kept as they are, and anything the edit touches is dropped. The parameter is a readonly array, so the function promises not to mutate its input and copies with the spread operator when it adjusts a value.

## Applying and ordering
Lines: 57-77
applySuggestions sorts a copy by descending from and applies them bottom-up, so earlier offsets stay valid while later text changes. It also maps the caret through each edit and returns both the new code and the new caret as an object.

orderSuggestions makes the order that Tab follows: the suggestion sitting at the caret first, then the others by position. It uses findIndex and array slicing, and avoids mutating the input by sorting a copy.

```mermaid
stateDiagram-v2
[*] --> Shown
Shown --> Shifted : edit elsewhere
Shown --> Shrunk : typed through
Shown --> Dropped : edit touches it
Shown --> Applied : accepted
```

## Provider types and crate use
Lines: 78-94
CodeAssistRequest carries the code, the caret offset, a kind of complete or fix, and a trigger of idle or explicit, all string literal unions. CodeAssistResult holds suggestions and an optional note. CodeAssistProvider is a function type from a request to a Promise of a result or null.

The codeDiagnostics file in this same folder imports singleChange from here. The editable CodeBlock component, defined elsewhere, takes a provider and uses the other functions.
