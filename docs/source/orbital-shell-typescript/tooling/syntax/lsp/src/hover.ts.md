## What this file is for
Lines: 1-42
This module provides hover text for .lolo. When the cursor is on the operator at the head of an s-expression call, it describes the operator using data from the orb signatures command. It has no dependency on the connection, so it is easy to test. It imports the Hover and Position types.

The interfaces model the JSON that orb signatures prints. SignatureType is a loose tagged shape with a kind and optional name, of, value, params and returns fields. OperatorParam, OperatorSignature and Signatures describe parameters, one operator and the whole table, which is a Record from operator name to signature. parseSignatures parses the output and throws if there is no operators object.

## Finding the call head
Lines: 43-53
HEAD_CHAR is a regular expression for the characters that may occur in an operator name, such as letters, digits, slash, hyphen and symbols. callHeadAt starts at the offset and scans left while the previous character matches, then scans right. It returns undefined if the token is empty, at the start of the text, or not preceded by an open parenthesis. Otherwise it returns the name with its start and end offsets. The paren check is what separates a call head from an argument.

## Rendering types and markdown
Lines: 54-90
typeText turns a SignatureType into a readable string using a switch on the kind: a variable shows its name, an array shows the element type with brackets, a union joins its members with bars, keyOf shows the keyword with the target, and fn shows parameters and a return type. The function is recursive and also accepts a plain string. Default falls back to the kind itself.

arityText gives one number when the minimum and maximum agree, a range otherwise, and nothing when unknown. operatorMarkdown builds an array of lines with conditional spreads: a bold title with arity, the description, a bullet per parameter with type and description, the return type, and the examples inside a fenced lolo block. It joins them with newlines.

```mermaid
flowchart LR
A[callHeadAt] --> B[hoverFor]
C[typeText] --> D[operatorMarkdown]
D --> B
```

## hoverFor
Lines: 91-104
hoverFor finds the call head at the offset. If there is none, or the name is not an own property of the operators table, which hasOwnProperty checks so inherited keys are not matched, it returns undefined. Otherwise it returns a Hover with markdown contents and a range computed from the cursor position minus the distance into the name. The server source, defined elsewhere, loads the signatures once and calls hoverFor on each hover request.
