## The reference pattern
Lines: 1-6
This tiny file holds the field template helpers of the Chrome host's tab code. REFERENCE is a regular expression that matches a brace-wrapped name such as an opening brace, an identifier starting with a letter or underscore, and a closing brace. The g flag makes it global, so it finds every match in a string, and the one capture group holds the bare name.

templateReferences calls matchAll on the template and maps each match to its first capture group, returning an array of names. matchAll returns an iterator, and Array.from with a mapping function turns it into an array in one step.

```mermaid
flowchart LR
A[Template] --> B[templateReferences]
A --> C[fillTemplate]
B --> C
C --> D[Filled text]
```

## Filling a template
Lines: 7-12
fillTemplate takes the template and a readonly record of string values. If any referenced name has a missing or empty value, it returns an empty string, so a half-filled template never leaks through. Otherwise replace with a callback substitutes each reference with its value. The nullish coalescing operator treats an undefined value as empty.

## How the crate uses it
Lines: 12-12
The tabs code uses these two functions where a field template is computed from page element values; the callers are defined elsewhere in the tabs folder. The file has no imports and no state.
